// File: backend/src/modules/sale/sale.service.ts
import { ClientSession } from 'mongoose';
import { addDays, differenceInDays, endOfDay, isValid, parseISO, startOfDay } from 'date-fns';
import { AppError } from '../../utils/app-error';
import { PaymentStatus } from '../../models/order.model';
import { ISale, PaymentMethod, SaleStatus } from '../../models/sale.model';
import { CreateQuoteInput, CreateSaleInput, SaleExportQuery, SaleHistoryQuery, SalesRangeQuery } from './sale.schema';
import { DateRange, ISaleRepository, NewSale, SaleHistoryFilter, SaleLine } from './repositories/sale.repository.interface';

const QUOTE_VALIDITY_DAYS = 7;
const EXPORT_LIMIT = 5000;
const DAILY_GROUPING_MAX_DAYS = 31;

interface PricedLine {
    label: string;
    line: SaleLine;
}

interface StockRequest {
    label: string;
    productId: string;
    variantId?: string;
    quantity: number;
}

export class SaleService {
    constructor(
        private readonly saleRepository: ISaleRepository,
        private readonly now: () => Date = () => new Date()
    ) {}

    /** Venta directa: exige caja abierta, fija precios en el servidor y descuenta stock en la misma transacción. */
    async createSale(input: CreateSaleInput, employeeId: string): Promise<ISale> {
        return this.saleRepository.withTransaction(async (session) => {
            const shiftId = await this.saleRepository.findOpenShiftId(session);
            if (!shiftId) throw new AppError('No hay una caja abierta para registrar la venta.', 400);

            const priced = await this.priceItems(input.items, session);
            this.assertDiscount(priced, input.totalDiscountAmount);
            await this.reserveStock(priced.map(toStockRequest), session);

            const sale = await this.saleRepository.createSale(
                this.buildNewSale(input, employeeId, shiftId, priced, {
                    status: SaleStatus.COMPLETED,
                    isQuote: false,
                    paymentMethod: input.paymentMethod,
                    receiptType: input.receiptType,
                    deliveryMethod: input.deliveryMethod,
                    storeLocation: input.storeLocation,
                }),
                session
            );

            if (input.paymentMethod === PaymentMethod.CASH) {
                await this.saleRepository.adjustShiftCash(
                    shiftId,
                    { salesCash: sale.totalPrice, expectedBalance: sale.totalPrice },
                    session
                );
            }
            return sale;
        });
    }

    /** Proforma: no toca stock ni caja, pero exige caja abierta como el resto de operaciones de venta. */
    async createQuote(input: CreateQuoteInput, employeeId: string): Promise<ISale> {
        const shiftId = await this.saleRepository.findOpenShiftId();
        if (!shiftId) throw new AppError('Se requiere una caja activa incluso para proformas.', 400);

        const priced = await this.priceItems(input.items);
        this.assertDiscount(priced, input.totalDiscountAmount);

        return this.saleRepository.createSale(
            this.buildNewSale(input, employeeId, shiftId, priced, {
                status: SaleStatus.QUOTE,
                isQuote: true,
                paymentMethod: PaymentMethod.CASH,
                receiptType: 'TICKET',
                quoteExpirationDate: addDays(this.now(), QUOTE_VALIDITY_DAYS),
            })
        );
    }

    /** Convierte una proforma en venta: revalida stock, numera el comprobante y ajusta caja. */
    async convertQuote(quoteId: string, employeeId: string, paymentMethod?: PaymentMethod): Promise<ISale> {
        return this.saleRepository.withTransaction(async (session) => {
            const quote = await this.saleRepository.findSaleById(quoteId, session);
            if (!quote || quote.status !== SaleStatus.QUOTE) {
                throw new AppError('La proforma no existe o ya ha sido procesada.', 400);
            }

            const shiftId = await this.saleRepository.findOpenShiftId(session);
            if (!shiftId) throw new AppError('Debe abrir caja para convertir esta proforma en venta.', 400);

            await this.reserveStock(
                quote.items.map((item) => ({
                    label: String(item.product),
                    productId: String(item.product),
                    variantId: item.variantId ? String(item.variantId) : undefined,
                    quantity: item.quantity,
                })),
                session
            );

            const receiptNumber = await this.saleRepository.nextReceiptNumber(quote.receiptType, session);
            const converted = await this.saleRepository.convertQuote(
                quoteId,
                { employee: employeeId, paymentMethod, receiptNumber },
                session
            );
            if (!converted) throw new AppError('La proforma no existe o ya ha sido procesada.', 400);

            if ((paymentMethod ?? quote.paymentMethod) === PaymentMethod.CASH) {
                await this.saleRepository.adjustShiftCash(
                    shiftId,
                    { salesCash: quote.totalPrice, expectedBalance: quote.totalPrice },
                    session
                );
            }

            return (await this.saleRepository.findSaleById(quoteId, session))!;
        });
    }

    /** Anula una venta: repone stock y corrige caja (el turno original si sigue abierto, si no el actual). */
    async refundSale(saleId: string, reason: string): Promise<ISale> {
        return this.saleRepository.withTransaction(async (session) => {
            const sale = await this.saleRepository.findSaleById(saleId, session);
            if (!sale) throw new AppError('Venta no encontrada.', 404);
            if (sale.status === SaleStatus.QUOTE) {
                throw new AppError('Las proformas no se anulan: se descartan sin afectar stock ni caja.', 400);
            }
            if (sale.status === SaleStatus.REFUNDED || sale.status === SaleStatus.CANCELED) {
                throw new AppError('Esta venta ya ha sido anulada o devuelta.', 400);
            }

            const marked = await this.saleRepository.markRefunded(saleId, reason, session);
            if (!marked) throw new AppError('Esta venta ya ha sido anulada o devuelta.', 400);

            for (const item of sale.items) {
                await this.saleRepository.incrementStock(
                    String(item.product),
                    item.variantId ? String(item.variantId) : undefined,
                    item.quantity,
                    session
                );
            }

            if (sale.paymentMethod === PaymentMethod.CASH) {
                await this.reverseCash(sale, session);
            }

            return (await this.saleRepository.findSaleById(saleId, session))!;
        });
    }

    async getHistory(query: SaleHistoryQuery) {
        const filter = this.toHistoryFilter(query);
        const skip = (query.page - 1) * query.limit;
        const [sales, total, totalAmount] = await Promise.all([
            this.saleRepository.findHistory(filter, skip, query.limit),
            this.saleRepository.countHistory(filter),
            this.saleRepository.sumHistory(filter),
        ]);
        return { sales, total, totalAmount };
    }

    async getQuotes(): Promise<ISale[]> {
        return this.saleRepository.findQuotes();
    }

    async getById(id: string): Promise<ISale> {
        const sale = await this.saleRepository.findSaleDetailById(id);
        if (!sale) throw new AppError('Venta no encontrada', 404);
        return sale;
    }

    async getForExport(query: SaleExportQuery): Promise<ISale[]> {
        return this.saleRepository.findForExport(this.toHistoryFilter(query), EXPORT_LIMIT);
    }

    async getPeriodReport(query: SalesRangeQuery) {
        const range = this.toRange(query);
        const dateFormat = differenceInDays(range.to, range.from) <= DAILY_GROUPING_MAX_DAYS ? '%Y-%m-%d' : '%Y-%m';
        return this.saleRepository.salesByPeriod(range, dateFormat);
    }

    async getSummary(query: SalesRangeQuery) {
        return this.saleRepository.salesSummary(this.toRange(query));
    }

    async getTopProducts(query: SalesRangeQuery & { limit: number }) {
        return this.saleRepository.topProducts(this.toRange(query), query.limit);
    }

    async getVendorReport(query: SalesRangeQuery) {
        return this.saleRepository.vendorReport(this.toRange(query));
    }

    /** Fija precio, costo y producto desde la base de datos; nunca confía en valores enviados por el cliente. */
    private async priceItems(
        items: { product: string; variantId?: string; quantity: number }[],
        session?: ClientSession
    ): Promise<PricedLine[]> {
        const priced: PricedLine[] = [];

        for (const item of items) {
            const product = await this.saleRepository.findSellableProduct(item.product, session);
            if (!product) throw new AppError(`Producto no encontrado: ${item.product}`, 400);

            let price = product.precio || 0;
            let cost = product.costo || 0;
            let variantId: SaleLine['variantId'];

            if (item.variantId) {
                const variant = product.variants.find((v) => String(v._id) === item.variantId);
                if (!variant) throw new AppError(`Variante no encontrada para el producto: ${product.nombre}`, 400);
                price = variant.precio ?? price;
                cost = variant.costo ?? cost;
                variantId = variant._id;
            }

            priced.push({
                label: product.nombre,
                line: {
                    product: product._id,
                    variantId,
                    quantity: item.quantity,
                    price,
                    cost,
                    discount: 0,
                },
            });
        }

        return priced;
    }

    private assertDiscount(priced: PricedLine[], discount: number) {
        const subtotal = priced.reduce((sum, { line }) => sum + line.price * line.quantity, 0);
        if (discount > subtotal) throw new AppError('El descuento no puede superar el total de la venta.', 400);
    }

    private async reserveStock(requests: StockRequest[], session?: ClientSession) {
        for (const request of requests) {
            const ok = await this.saleRepository.decrementStock(request.productId, request.variantId, request.quantity, session);
            if (!ok) throw new AppError(`Stock insuficiente para: ${request.label}`, 400);
        }
    }

    private async reverseCash(sale: ISale, session: ClientSession) {
        const shiftId = String(sale.cashShiftId);
        if (await this.saleRepository.isShiftOpen(shiftId, session)) {
            await this.saleRepository.adjustShiftCash(shiftId, { salesCash: -sale.totalPrice, expectedBalance: -sale.totalPrice }, session);
            return;
        }

        const currentShiftId = await this.saleRepository.findOpenShiftId(session);
        if (currentShiftId) {
            await this.saleRepository.adjustShiftCash(currentShiftId, { expectedBalance: -sale.totalPrice }, session);
        }
    }

    private buildNewSale(
        draft: CreateQuoteInput,
        employeeId: string,
        shiftId: string,
        priced: PricedLine[],
        extra: Partial<Pick<NewSale, 'status' | 'isQuote' | 'paymentMethod' | 'receiptType' | 'deliveryMethod' | 'storeLocation' | 'quoteExpirationDate'>> & {
            status: SaleStatus;
            isQuote: boolean;
            paymentMethod: PaymentMethod;
            receiptType: NewSale['receiptType'];
        }
    ): NewSale {
        return {
            customer: draft.customer,
            customerSnapshot: draft.customerSnapshot,
            employee: employeeId,
            cashShiftId: shiftId,
            items: priced.map(({ line }) => line),
            totalDiscountAmount: draft.totalDiscountAmount,
            paymentStatus: PaymentStatus.APPROVED,
            deliveryMethod: extra.deliveryMethod ?? 'PICKUP',
            storeLocation: extra.storeLocation,
            status: extra.status,
            isQuote: extra.isQuote,
            paymentMethod: extra.paymentMethod,
            receiptType: extra.receiptType,
            quoteExpirationDate: extra.quoteExpirationDate,
        };
    }

    private toHistoryFilter(query: SaleHistoryQuery | SaleExportQuery): SaleHistoryFilter {
        const filter: SaleHistoryFilter = {
            search: query.search,
            status: query.status,
            cashShiftId: query.cashShiftId,
        };
        if (query.startDate) filter.from = startOfDay(this.parseDate(query.startDate, 'startDate'));
        if (query.endDate) filter.to = endOfDay(this.parseDate(query.endDate, 'endDate'));
        return filter;
    }

    private toRange(query: SalesRangeQuery): DateRange {
        return {
            from: startOfDay(this.parseDate(query.fechaInicio, 'fechaInicio')),
            to: endOfDay(this.parseDate(query.fechaFin, 'fechaFin')),
        };
    }

    private parseDate(value: string, field: string): Date {
        const date = parseISO(value);
        if (!isValid(date)) throw new AppError(`Fecha inválida en ${field}`, 400);
        return date;
    }
}

function toStockRequest({ label, line }: PricedLine): StockRequest {
    return {
        label,
        productId: String(line.product),
        variantId: line.variantId ? String(line.variantId) : undefined,
        quantity: line.quantity,
    };
}
