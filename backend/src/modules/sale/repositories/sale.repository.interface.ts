// File: backend/src/modules/sale/repositories/sale.repository.interface.ts
import type { ClientSession, Types } from 'mongoose';
import { ISale, ISaleItem, PaymentMethod, ReceiptCounter } from '../../../models/sale.model';

/** Producto activo con lo necesario para fijar precio, costo y stock de una venta. */
export interface SellableProduct {
    _id: Types.ObjectId;
    nombre: string;
    precio: number;
    costo: number;
    stock: number;
    variants: { _id: Types.ObjectId; precio?: number; costo?: number; stock: number }[];
}

export type SaleLine = ISaleItem;

export interface NewSale {
    customer?: string;
    customerSnapshot?: ISale['customerSnapshot'];
    employee: string;
    cashShiftId: string;
    items: SaleLine[];
    totalDiscountAmount: number;
    receiptType: 'TICKET' | 'BOLETA' | 'FACTURA';
    status: ISale['status'];
    isQuote: boolean;
    quoteExpirationDate?: Date;
    paymentMethod: PaymentMethod;
    paymentStatus: ISale['paymentStatus'];
    deliveryMethod: 'PICKUP' | 'DELIVERY';
    storeLocation?: string;
}

export interface SaleHistoryFilter {
    search?: string;
    from?: Date;
    to?: Date;
    status?: string;
    cashShiftId?: string;
}

export interface DateRange {
    from: Date;
    to: Date;
}

export interface SalesPeriodRow {
    label: string;
    ventas: number;
    cantidadVentas: number;
    unidadesVendidas: number;
}

export interface SalesSummary {
    totalSales: number;
    numberSales: number;
    totalUnitsSold: number;
    margin: number;
}

export interface TopProductRow {
    productId: string;
    nombre: string;
    totalQuantity: number;
    totalSales: number;
    margin: number;
}

export interface VendorRow {
    employeeId: string;
    nombre: string;
    numSales: number;
    totalUnits: number;
    totalSales: number;
    margin: number;
}

/** `salesCash` solo cambia si la venta fue en efectivo en ese mismo turno; `expectedBalance` es el saldo que debe haber en caja. */
export interface ShiftCashDelta {
    salesCash?: number;
    expectedBalance: number;
}

export interface ISaleRepository {
    withTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T>;

    // Caja
    findOpenShiftId(session?: ClientSession): Promise<string | null>;
    isShiftOpen(shiftId: string, session?: ClientSession): Promise<boolean>;
    adjustShiftCash(shiftId: string, delta: ShiftCashDelta, session?: ClientSession): Promise<void>;

    // Productos y stock
    findSellableProduct(productId: string, session?: ClientSession): Promise<SellableProduct | null>;
    /** Descuenta de forma atómica solo si hay stock suficiente. */
    decrementStock(productId: string, variantId: string | undefined, quantity: number, session?: ClientSession): Promise<boolean>;
    incrementStock(productId: string, variantId: string | undefined, quantity: number, session?: ClientSession): Promise<void>;

    // Ventas
    createSale(data: NewSale, session?: ClientSession): Promise<ISale>;
    findSaleById(id: string, session?: ClientSession): Promise<ISale | null>;
    findSaleDetailById(id: string): Promise<ISale | null>;
    findQuotes(): Promise<ISale[]>;
    findHistory(filter: SaleHistoryFilter, skip: number, limit: number): Promise<ISale[]>;
    countHistory(filter: SaleHistoryFilter): Promise<number>;
    sumHistory(filter: SaleHistoryFilter): Promise<number>;
    findForExport(filter: SaleHistoryFilter, limit: number): Promise<ISale[]>;
    /** Pasa una proforma a venta solo si sigue siendo proforma. */
    convertQuote(id: string, data: { employee: string; paymentMethod?: PaymentMethod; receiptNumber: string }, session?: ClientSession): Promise<boolean>;
    /** Marca como anulada solo si no lo está ya. */
    markRefunded(id: string, reason: string, session?: ClientSession): Promise<boolean>;
    nextReceiptNumber(counter: ReceiptCounter, session?: ClientSession): Promise<string>;

    // Reportes
    salesByPeriod(range: DateRange, dateFormat: string): Promise<SalesPeriodRow[]>;
    salesSummary(range: DateRange): Promise<SalesSummary>;
    topProducts(range: DateRange, limit: number): Promise<TopProductRow[]>;
    vendorReport(range: DateRange): Promise<VendorRow[]>;
}
