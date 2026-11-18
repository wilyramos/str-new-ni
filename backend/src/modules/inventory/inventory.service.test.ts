// File: backend/src/modules/inventory/inventory.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { IInventoryLog } from '../../models/inventory.model';
import { InventoryService, LOW_STOCK_THRESHOLD } from './inventory.service';
import {
    CreateInventoryLogData,
    IInventoryRepository,
    InventoryProduct,
    StockUpdateResult,
} from './repositories/inventory.repository.interface';

class InMemoryInventoryRepository implements IInventoryRepository {
    products: InventoryProduct[] = [];
    logs: IInventoryLog[] = [];
    lastSearch: string | undefined;

    async findProducts(search?: string) {
        this.lastSearch = search;
        return this.products;
    }

    async setStock(productId: string, variantId: string | undefined, newStock: number): Promise<StockUpdateResult> {
        const product = this.products.find((p) => String(p._id) === productId);
        if (!product) return { status: 'product_not_found' };

        if (!variantId) {
            const previousStock = product.stock ?? 0;
            product.stock = newStock;
            return { status: 'updated', previousStock };
        }

        const variant = product.variants?.find((v) => String(v._id) === variantId);
        if (!variant) return { status: 'variant_not_found' };

        const previousStock = variant.stock ?? 0;
        variant.stock = newStock;
        return { status: 'updated', previousStock };
    }

    async createLog(data: CreateInventoryLogData) {
        const log: IInventoryLog = {
            ...data,
            _id: new Types.ObjectId(),
            productId: new Types.ObjectId(data.productId),
            variantId: data.variantId ? new Types.ObjectId(data.variantId) : undefined,
            createdAt: new Date(),
        };
        this.logs.push(log);
        return log;
    }

    async findLogs() {
        return [];
    }
}

const simpleProduct = (overrides: Partial<InventoryProduct> = {}): InventoryProduct => ({
    _id: new Types.ObjectId(),
    nombre: 'Cargador',
    sku: 'CAR-1',
    barcode: '111',
    stock: 10,
    precio: 30,
    imagenes: ['cargador.jpg'],
    isActive: true,
    ...overrides,
});

const expectAppError = async (promise: Promise<unknown>, statusCode: number) => {
    const error = await promise.then(
        () => null,
        (e) => e
    );
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(statusCode);
};

describe('InventoryService', () => {
    let repository: InMemoryInventoryRepository;
    let service: InventoryService;

    const query = { filter: 'all' as const, page: 1, limit: 10 };

    beforeEach(() => {
        repository = new InMemoryInventoryRepository();
        service = new InventoryService(repository);
    });

    describe('getInventory', () => {
        it('un producto simple genera una fila', async () => {
            const product = simpleProduct();
            repository.products = [product];

            const { items, total } = await service.getInventory(query);

            expect(total).toBe(1);
            expect(items[0]).toEqual({
                productId: product._id,
                variantId: null,
                nombre: 'Cargador',
                sku: 'CAR-1',
                barcode: '111',
                stock: 10,
                price: 30,
                imagen: 'cargador.jpg',
                isActive: true,
                hasVariants: false,
            });
        });

        it('un producto con variantes genera una fila por variante, heredando datos del producto', async () => {
            const variantA = new Types.ObjectId();
            const variantB = new Types.ObjectId();
            repository.products = [
                simpleProduct({
                    nombre: 'Celular',
                    sku: 'CEL',
                    precio: 1000,
                    variants: [
                        { _id: variantA, stock: 3, sku: 'CEL-NEG', precio: 1100, imagenes: ['negro.jpg'], atributos: { color: 'Negro', memoria: '128GB' } },
                        { _id: variantB, stock: 0, nombre: 'Variante B', atributos: {} },
                    ],
                }),
            ];

            const { items } = await service.getInventory(query);

            expect(items).toHaveLength(2);
            expect(items[0]).toMatchObject({
                variantId: variantA,
                nombre: 'Celular — Negro / 128GB',
                sku: 'CEL-NEG',
                price: 1100,
                imagen: 'negro.jpg',
                stock: 3,
                hasVariants: true,
            });
            // Sin atributos usa el nombre de la variante; sin SKU, precio ni imagen hereda del producto
            expect(items[1]).toMatchObject({
                variantId: variantB,
                nombre: 'Variante B',
                sku: 'CEL',
                price: 1000,
                imagen: 'cargador.jpg',
                stock: 0,
            });
        });

        it('usa valores por defecto cuando faltan datos', async () => {
            repository.products = [
                simpleProduct({ sku: undefined, barcode: undefined, stock: undefined, precio: undefined, imagenes: [] }),
            ];

            const { items } = await service.getInventory(query);

            expect(items[0]).toMatchObject({ sku: 'SIN SKU', barcode: '', stock: 0, price: 0, imagen: null });
        });

        it('filtro low: solo stock en el umbral o por debajo', async () => {
            repository.products = [
                simpleProduct({ nombre: 'bajo', stock: LOW_STOCK_THRESHOLD }),
                simpleProduct({ nombre: 'suficiente', stock: LOW_STOCK_THRESHOLD + 1 }),
                simpleProduct({ nombre: 'agotado', stock: 0 }),
            ];

            const { items } = await service.getInventory({ ...query, filter: 'low' });

            expect(items.map((i) => i.nombre)).toEqual(['bajo', 'agotado']);
        });

        it('filtro out: solo sin stock', async () => {
            repository.products = [simpleProduct({ nombre: 'con', stock: 1 }), simpleProduct({ nombre: 'sin', stock: 0 })];

            const { items } = await service.getInventory({ ...query, filter: 'out' });

            expect(items.map((i) => i.nombre)).toEqual(['sin']);
        });

        it('pagina sobre las filas resultantes', async () => {
            repository.products = Array.from({ length: 5 }, (_, i) => simpleProduct({ nombre: `p${i}` }));

            const result = await service.getInventory({ ...query, page: 2, limit: 2 });

            expect(result.items.map((i) => i.nombre)).toEqual(['p2', 'p3']);
            expect(result).toMatchObject({ total: 5, page: 2, limit: 2 });
        });

        it('pasa el término de búsqueda al repositorio', async () => {
            await service.getInventory({ ...query, search: 'cel' });
            expect(repository.lastSearch).toBe('cel');
        });
    });

    describe('adjustStock', () => {
        it('ajusta el stock de un producto simple y registra la auditoría', async () => {
            const product = simpleProduct({ stock: 10 });
            repository.products = [product];

            const result = await service.adjustStock(
                { productId: String(product._id), newStock: 4, reason: 'Merma' },
                'admin@tienda.pe'
            );

            expect(product.stock).toBe(4);
            expect(result).toMatchObject({ previousStock: 10, newStock: 4, quantityChange: -6, variantId: null });
            expect(repository.logs[0]).toMatchObject({
                type: 'adjustment',
                previousStock: 10,
                newStock: 4,
                quantityChange: -6,
                reason: 'Merma',
                actionBy: 'admin@tienda.pe',
            });
        });

        it('ajusta el stock de una variante sin tocar el del producto', async () => {
            const variantId = new Types.ObjectId();
            const product = simpleProduct({ stock: 99, variants: [{ _id: variantId, stock: 2 }] });
            repository.products = [product];

            const result = await service.adjustStock(
                { productId: String(product._id), variantId: String(variantId), newStock: 7 },
                'admin@tienda.pe'
            );

            expect(product.variants![0].stock).toBe(7);
            expect(product.stock).toBe(99);
            expect(result).toMatchObject({ previousStock: 2, quantityChange: 5, variantId: String(variantId) });
        });

        it('usa un motivo por defecto si no se envía', async () => {
            const product = simpleProduct();
            repository.products = [product];

            await service.adjustStock({ productId: String(product._id), newStock: 1 }, 'admin');

            expect(repository.logs[0].reason).toContain('Ajuste manual');
        });

        it('trata variantId null como producto simple', async () => {
            const product = simpleProduct({ stock: 3 });
            repository.products = [product];

            await service.adjustStock({ productId: String(product._id), variantId: null, newStock: 8 }, 'admin');

            expect(product.stock).toBe(8);
        });

        it('rechaza un producto inexistente (404) sin registrar auditoría', async () => {
            await expectAppError(
                service.adjustStock({ productId: String(new Types.ObjectId()), newStock: 1 }, 'admin'),
                404
            );
            expect(repository.logs).toHaveLength(0);
        });

        it('rechaza una variante inexistente (404)', async () => {
            const product = simpleProduct({ variants: [{ _id: new Types.ObjectId(), stock: 1 }] });
            repository.products = [product];

            await expectAppError(
                service.adjustStock(
                    { productId: String(product._id), variantId: String(new Types.ObjectId()), newStock: 1 },
                    'admin'
                ),
                404
            );
            expect(repository.logs).toHaveLength(0);
        });
    });
});
