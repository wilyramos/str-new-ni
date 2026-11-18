// File: backend/src/modules/sale/sale.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { ISale, PaymentMethod, SaleStatus } from '../../models/sale.model';
import { CreateQuoteSchema, CreateSaleSchema } from './sale.schema';
import { SaleService } from './sale.service';
import {
    ISaleRepository,
    NewSale,
    SellableProduct,
    ShiftCashDelta,
} from './repositories/sale.repository.interface';

interface FakeShift {
    status: 'OPEN' | 'CLOSED';
    totalSalesCash: number;
    expectedBalance: number;
}

class InMemorySaleRepository implements ISaleRepository {
    shifts = new Map<string, FakeShift>();
    products = new Map<string, SellableProduct & { deletedAt: null }>();
    sales: ISale[] = [];
    private receiptSeq = 1000;

    private clone<T>(value: T): T {
        return JSON.parse(JSON.stringify(value));
    }

    async withTransaction<T>(work: (session: any) => Promise<T>): Promise<T> {
        const snapshot = this.clone({
            shifts: [...this.shifts.entries()],
            products: [...this.products.entries()],
            sales: this.sales,
            receiptSeq: this.receiptSeq,
        });
        try {
            return await work(undefined);
        } catch (error) {
            this.shifts = new Map(snapshot.shifts);
            this.products = new Map(snapshot.products);
            this.sales = snapshot.sales;
            this.receiptSeq = snapshot.receiptSeq;
            throw error;
        }
    }

    async findOpenShiftId() {
        const entry = [...this.shifts.entries()].find(([, s]) => s.status === 'OPEN');
        return entry ? entry[0] : null;
    }

    async isShiftOpen(shiftId: string) {
        return this.shifts.get(shiftId)?.status === 'OPEN';
    }

    async adjustShiftCash(shiftId: string, delta: ShiftCashDelta) {
        const shift = this.shifts.get(shiftId)!;
        shift.expectedBalance += delta.expectedBalance;
        shift.totalSalesCash += delta.salesCash ?? 0;
    }

    async findSellableProduct(productId: string) {
        const product = this.products.get(productId);
        return product ? this.clone(product) : null;
    }

    async decrementStock(productId: string, variantId: string | undefined, quantity: number) {
        const product = this.products.get(productId)!;
        if (variantId) {
            const variant = product.variants.find((v) => String(v._id) === variantId)!;
            if (variant.stock < quantity) return false;
            variant.stock -= quantity;
            product.stock -= quantity;
            return true;
        }
        if (product.stock < quantity) return false;
        product.stock -= quantity;
        return true;
    }

    async incrementStock(productId: string, variantId: string | undefined, quantity: number) {
        const product = this.products.get(productId)!;
        if (variantId) {
            product.variants.find((v) => String(v._id) === variantId)!.stock += quantity;
        }
        product.stock += quantity;
    }

    async createSale(data: NewSale): Promise<ISale> {
        const subtotal = data.items.reduce((sum, i) => sum + i.price * i.quantity - (i.discount || 0), 0);
        const sale = {
            ...data,
            _id: new Types.ObjectId(),
            subtotal,
            totalPrice: Math.max(0, subtotal - data.totalDiscountAmount),
            receiptNumber: data.status === SaleStatus.QUOTE ? `P001-${this.receiptSeq++}` : undefined,
            statusHistory: [],
            createdAt: new Date(),
        } as unknown as ISale;
        this.sales.push(sale);
        return this.clone(sale);
    }

    async findSaleById(id: string) {
        const sale = this.sales.find((s) => String(s._id) === id);
        return sale ? this.clone(sale) : null;
    }

    async findSaleDetailById(id: string) {
        return this.findSaleById(id);
    }

    async findQuotes() {
        return this.sales.filter((s) => s.status === SaleStatus.QUOTE).map((s) => this.clone(s));
    }

    async findHistory() {
        return this.sales.filter((s) => s.status !== SaleStatus.QUOTE).map((s) => this.clone(s));
    }

    async countHistory() {
        return this.sales.filter((s) => s.status !== SaleStatus.QUOTE).length;
    }

    async sumHistory() {
        return this.sales.filter((s) => s.status !== SaleStatus.QUOTE).reduce((sum, s) => sum + s.totalPrice, 0);
    }

    async findForExport() {
        return this.findHistory();
    }

    async convertQuote(id: string, data: { employee: string; paymentMethod?: PaymentMethod; receiptNumber: string }) {
        const sale = this.sales.find((s) => String(s._id) === id);
        if (!sale || sale.status !== SaleStatus.QUOTE) return false;
        sale.status = SaleStatus.COMPLETED;
        sale.isQuote = false;
        sale.receiptNumber = data.receiptNumber;
        if (data.paymentMethod) sale.paymentMethod = data.paymentMethod;
        return true;
    }

    async markRefunded(id: string, reason: string) {
        const sale = this.sales.find((s) => String(s._id) === id);
        if (!sale || [SaleStatus.QUOTE, SaleStatus.REFUNDED, SaleStatus.CANCELED].includes(sale.status)) return false;
        sale.status = SaleStatus.REFUNDED;
        sale.statusHistory.push({ status: SaleStatus.REFUNDED, changedAt: new Date(), reason });
        return true;
    }

    async nextReceiptNumber(counter: string) {
        return `${counter[0]}001-${this.receiptSeq++}`;
    }

    async salesByPeriod(): Promise<never[]> { throw new Error('no usado en estas pruebas'); }
    async salesSummary(): Promise<never> { throw new Error('no usado en estas pruebas'); }
    async topProducts(): Promise<never[]> { throw new Error('no usado en estas pruebas'); }
    async vendorReport(): Promise<never[]> { throw new Error('no usado en estas pruebas'); }
}

const statusOf = (promise: Promise<unknown>) =>
    promise.then(
        () => 'ok',
        (e) => (e instanceof AppError ? e.statusCode : e)
    );

const EMPLOYEE = new Types.ObjectId().toString();

const saleBody = (items: object[], extra: object = {}) =>
    CreateSaleSchema.parse({ body: { items, ...extra } }).body;

const quoteBody = (items: object[], extra: object = {}) =>
    CreateQuoteSchema.parse({ body: { items, ...extra } }).body;

describe('SaleService', () => {
    let repository: InMemorySaleRepository;
    let service: SaleService;
    let shiftId: string;
    let laptopId: string;
    let mouseId: string;
    let shirtId: string;
    let shirtVariantId: string;

    beforeEach(() => {
        repository = new InMemorySaleRepository();
        service = new SaleService(repository, () => new Date(2026, 10, 20));

        shiftId = new Types.ObjectId().toString();
        repository.shifts.set(shiftId, { status: 'OPEN', totalSalesCash: 0, expectedBalance: 100 });

        laptopId = new Types.ObjectId().toString();
        repository.products.set(laptopId, {
            _id: laptopId as unknown as Types.ObjectId,
            nombre: 'Laptop',
            precio: 2000,
            costo: 1500,
            stock: 3,
            variants: [],
            deletedAt: null,
        });

        mouseId = new Types.ObjectId().toString();
        repository.products.set(mouseId, {
            _id: mouseId as unknown as Types.ObjectId,
            nombre: 'Mouse',
            precio: 50,
            costo: 20,
            stock: 10,
            variants: [],
            deletedAt: null,
        });

        shirtId = new Types.ObjectId().toString();
        shirtVariantId = new Types.ObjectId().toString();
        repository.products.set(shirtId, {
            _id: shirtId as unknown as Types.ObjectId,
            nombre: 'Camiseta',
            precio: 60,
            costo: 25,
            stock: 4,
            variants: [{ _id: shirtVariantId as unknown as Types.ObjectId, precio: 70, costo: 30, stock: 4 }],
            deletedAt: null,
        });
    });

    describe('createSale', () => {
        it('exige una caja abierta (400)', async () => {
            repository.shifts.get(shiftId)!.status = 'CLOSED';
            const body = saleBody([{ product: laptopId, quantity: 1 }]);
            expect(await statusOf(service.createSale(body, EMPLOYEE))).toBe(400);
        });

        it('fija precio y costo desde la base de datos, no desde el cliente', async () => {
            const sale = await service.createSale(saleBody([{ product: laptopId, quantity: 2 }]), EMPLOYEE);
            expect(sale.items[0]).toMatchObject({ price: 2000, cost: 1500, quantity: 2 });
            expect(sale.totalPrice).toBe(4000);
        });

        it('usa el precio de la variante cuando corresponde', async () => {
            const sale = await service.createSale(
                saleBody([{ product: shirtId, variantId: shirtVariantId, quantity: 1 }]),
                EMPLOYEE
            );
            expect(sale.items[0]).toMatchObject({ price: 70, cost: 30 });
        });

        it('rechaza una variante que no pertenece al producto (400)', async () => {
            const body = saleBody([{ product: shirtId, variantId: new Types.ObjectId().toString(), quantity: 1 }]);
            expect(await statusOf(service.createSale(body, EMPLOYEE))).toBe(400);
        });

        it('descuenta stock y no guarda la venta si falta stock', async () => {
            const body = saleBody([
                { product: mouseId, quantity: 2 },
                { product: laptopId, quantity: 5 },
            ]);

            expect(await statusOf(service.createSale(body, EMPLOYEE))).toBe(400);
            expect(repository.sales).toHaveLength(0);
            expect(repository.products.get(mouseId)!.stock).toBe(10);
        });

        it('suma a la caja solo si el pago es en efectivo', async () => {
            await service.createSale(saleBody([{ product: mouseId, quantity: 1 }], { paymentMethod: 'CARD' }), EMPLOYEE);
            expect(repository.shifts.get(shiftId)!.expectedBalance).toBe(100);

            await service.createSale(saleBody([{ product: mouseId, quantity: 2 }], { paymentMethod: 'CASH' }), EMPLOYEE);
            expect(repository.shifts.get(shiftId)).toMatchObject({ expectedBalance: 200, totalSalesCash: 100 });
        });

        it('rechaza un descuento mayor que el total (400)', async () => {
            const body = saleBody([{ product: mouseId, quantity: 1 }], { totalDiscountAmount: 51 });
            expect(await statusOf(service.createSale(body, EMPLOYEE))).toBe(400);
        });

        it('asigna el vendedor autenticado', async () => {
            const sale = await service.createSale(saleBody([{ product: mouseId, quantity: 1 }]), EMPLOYEE);
            expect(String(sale.employee)).toBe(EMPLOYEE);
        });
    });

    describe('createQuote', () => {
        it('no descuenta stock ni toca la caja', async () => {
            const quote = await service.createQuote(quoteBody([{ product: laptopId, quantity: 2 }]), EMPLOYEE);

            expect(quote.status).toBe(SaleStatus.QUOTE);
            expect(repository.products.get(laptopId)!.stock).toBe(3);
            expect(repository.shifts.get(shiftId)!.expectedBalance).toBe(100);
        });

        it('exige caja abierta (400)', async () => {
            repository.shifts.get(shiftId)!.status = 'CLOSED';
            expect(await statusOf(service.createQuote(quoteBody([{ product: mouseId, quantity: 1 }]), EMPLOYEE))).toBe(400);
        });
    });

    describe('convertQuote', () => {
        it('descuenta stock, numera el comprobante y suma a caja si es efectivo', async () => {
            const quote = await service.createQuote(quoteBody([{ product: laptopId, quantity: 1 }]), EMPLOYEE);

            const sale = await service.convertQuote(String(quote._id), EMPLOYEE, PaymentMethod.CASH);

            expect(sale.status).toBe(SaleStatus.COMPLETED);
            expect(sale.receiptNumber).toMatch(/^T001-/);
            expect(repository.products.get(laptopId)!.stock).toBe(2);
            expect(repository.shifts.get(shiftId)!.expectedBalance).toBe(2100);
        });

        it('una proforma solo se convierte una vez (400)', async () => {
            const quote = await service.createQuote(quoteBody([{ product: mouseId, quantity: 1 }]), EMPLOYEE);
            await service.convertQuote(String(quote._id), EMPLOYEE);
            expect(await statusOf(service.convertQuote(String(quote._id), EMPLOYEE))).toBe(400);
        });

        it('no convierte si el stock se agotó después de la proforma (400)', async () => {
            const quote = await service.createQuote(quoteBody([{ product: laptopId, quantity: 3 }]), EMPLOYEE);
            repository.products.get(laptopId)!.stock = 1;
            expect(await statusOf(service.convertQuote(String(quote._id), EMPLOYEE))).toBe(400);
        });
    });

    describe('refundSale', () => {
        it('repone stock y resta de la caja si el turno sigue abierto', async () => {
            const sale = await service.createSale(saleBody([{ product: mouseId, quantity: 2 }], { paymentMethod: 'CASH' }), EMPLOYEE);

            const refunded = await service.refundSale(String(sale._id), 'Cliente desistió');

            expect(refunded.status).toBe(SaleStatus.REFUNDED);
            expect(repository.products.get(mouseId)!.stock).toBe(10);
            expect(repository.shifts.get(shiftId)).toMatchObject({ expectedBalance: 100, totalSalesCash: 0 });
        });

        it('si el turno original cerró, resta el saldo esperado del turno actual', async () => {
            const sale = await service.createSale(saleBody([{ product: mouseId, quantity: 1 }], { paymentMethod: 'CASH' }), EMPLOYEE);

            repository.shifts.get(shiftId)!.status = 'CLOSED';
            const currentShiftId = new Types.ObjectId().toString();
            repository.shifts.set(currentShiftId, { status: 'OPEN', totalSalesCash: 0, expectedBalance: 500 });

            await service.refundSale(String(sale._id), 'Devolución');

            expect(repository.shifts.get(currentShiftId)).toMatchObject({ expectedBalance: 450, totalSalesCash: 0 });
        });

        it('no anula dos veces (400)', async () => {
            const sale = await service.createSale(saleBody([{ product: mouseId, quantity: 1 }]), EMPLOYEE);
            await service.refundSale(String(sale._id), 'primera');
            expect(await statusOf(service.refundSale(String(sale._id), 'segunda'))).toBe(400);
            expect(repository.products.get(mouseId)!.stock).toBe(10);
        });

        it('una proforma no se anula: no tiene stock descontado (400)', async () => {
            const quote = await service.createQuote(quoteBody([{ product: mouseId, quantity: 1 }]), EMPLOYEE);
            expect(await statusOf(service.refundSale(String(quote._id), 'x'))).toBe(400);
            expect(repository.products.get(mouseId)!.stock).toBe(10);
        });

        it('una venta inexistente responde 404', async () => {
            expect(await statusOf(service.refundSale(new Types.ObjectId().toString(), 'x'))).toBe(404);
        });
    });
});
