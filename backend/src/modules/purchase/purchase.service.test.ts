// File: backend/src/modules/purchase/purchase.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { IPurchase } from '../../models/purchase.model';
import { PurchaseService } from './purchase.service';
import {
    CreatePurchaseResult,
    IPurchaseRepository,
    NewPurchase,
    PurchaseFilters,
} from './repositories/purchase.repository.interface';

class FakePurchaseRepository implements IPurchaseRepository {
    knownProducts = new Set<string>();
    received: NewPurchase | null = null;
    lastQuery: { filters: PurchaseFilters; page: number; limit: number } | null = null;
    stored: IPurchase[] = [];

    async createAndReceiveStock(data: NewPurchase): Promise<CreatePurchaseResult> {
        const missing = data.items.find((item) => !this.knownProducts.has(item.productId));
        if (missing) return { status: 'product_not_found', productId: missing.productId };

        this.received = data;
        const purchase: IPurchase = {
            _id: new Types.ObjectId(),
            numeroCompra: this.stored.length + 1,
            proveedor: data.proveedor,
            items: data.items.map((item) => ({ ...item, productId: new Types.ObjectId(item.productId) })),
            total: data.total,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.stored.push(purchase);
        return { status: 'created', purchase };
    }

    async findByIdWithProducts() {
        return null;
    }

    async findPaginated(filters: PurchaseFilters, page: number, limit: number) {
        this.lastQuery = { filters, page, limit };
        return { items: this.stored, total: this.stored.length };
    }
}

describe('PurchaseService', () => {
    const productA = new Types.ObjectId().toString();
    const productB = new Types.ObjectId().toString();

    let repository: FakePurchaseRepository;
    let service: PurchaseService;

    beforeEach(() => {
        repository = new FakePurchaseRepository();
        repository.knownProducts = new Set([productA, productB]);
        service = new PurchaseService(repository);
    });

    describe('createPurchase', () => {
        it('calcula el total de cada item y el total de la compra', async () => {
            const purchase = await service.createPurchase({
                proveedor: 'Importadora Lima',
                items: [
                    { productId: productA, quantity: 3, priceUnit: 10 },
                    { productId: productB, quantity: 2, priceUnit: 25.5 },
                ],
            });

            expect(repository.received?.items.map((i) => i.totalPrice)).toEqual([30, 51]);
            expect(purchase.total).toBe(81);
            expect(purchase.proveedor).toBe('Importadora Lima');
        });

        it('ignora cualquier total enviado por el cliente', async () => {
            const tampered = { productId: productA, quantity: 2, priceUnit: 10, totalPrice: 1 };

            const purchase = await service.createPurchase({ proveedor: 'X', items: [tampered] });

            expect(purchase.total).toBe(20);
            expect(repository.received?.items[0].totalPrice).toBe(20);
        });

        it('rechaza la compra si un producto no existe (404)', async () => {
            const unknown = new Types.ObjectId().toString();

            const error = await service
                .createPurchase({ proveedor: 'X', items: [{ productId: unknown, quantity: 1, priceUnit: 1 }] })
                .then(
                    () => null,
                    (e) => e
                );

            expect(error).toBeInstanceOf(AppError);
            expect(error.statusCode).toBe(404);
            expect(error.message).toContain(unknown);
            expect(repository.stored).toHaveLength(0);
        });
    });

    describe('getPurchaseById', () => {
        it('rechaza una compra inexistente (404)', async () => {
            const error = await service.getPurchaseById(new Types.ObjectId().toString()).then(
                () => null,
                (e) => e
            );

            expect(error).toBeInstanceOf(AppError);
            expect(error.statusCode).toBe(404);
        });
    });

    describe('getPurchases', () => {
        it('pasa filtros y paginación al repositorio', async () => {
            const result = await service.getPurchases({ page: 2, limit: 5, numeroCompra: 7, proveedor: 'lima' });

            expect(repository.lastQuery).toEqual({
                filters: { numeroCompra: 7, proveedor: 'lima' },
                page: 2,
                limit: 5,
            });
            expect(result).toMatchObject({ page: 2, limit: 5, total: 0 });
        });

        it('convierte la fecha en el rango del día completo, en hora local', async () => {
            await service.getPurchases({ page: 1, limit: 10, fecha: '2026-08-27' });

            expect(repository.lastQuery?.filters.createdBetween).toEqual({
                from: new Date(2026, 7, 27, 0, 0, 0, 0),
                to: new Date(2026, 7, 27, 23, 59, 59, 999),
            });
        });
    });
});
