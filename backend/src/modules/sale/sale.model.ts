// File: backend/src/modules/sale/sale.model.ts
import mongoose, { ClientSession, Schema, Document, Types } from 'mongoose';
import { IUser } from '../../models/User';
import { IProduct } from '../../models/Product';
import { PaymentStatus } from '../../models/Order';
import { Counter } from '../../models/Counter';
import { ICashShift } from '../cash/cash.model';

export enum SaleStatus {
    QUOTE = 'QUOTE',
    PENDING = 'PENDING',
    COMPLETED = 'COMPLETED',
    PARTIALLY_REFUNDED = 'PARTIALLY_REFUNDED',
    REFUNDED = 'REFUNDED',
    CANCELED = 'CANCELED',
}

export enum PaymentMethod {
    CASH = 'CASH',
    CARD = 'CARD',
    YAPE = 'YAPE',
    PLIN = 'PLIN',
    TRANSFER = 'TRANSFER',
}

export type ReceiptCounter = 'TICKET' | 'BOLETA' | 'FACTURA' | 'PROFORMA';

/** Correlativo `T001-00001001` (o `P001-…` para proformas). Dentro de una transacción no deja huecos si se aborta. */
export async function nextReceiptNumber(counter: ReceiptCounter, session?: ClientSession): Promise<string> {
    const doc = await Counter.findOneAndUpdate(
        { name: counter },
        { $inc: { seq: 1 } },
        { new: true, upsert: true, setOnInsert: { seq: 1000 }, session }
    );
    const prefix = counter === 'PROFORMA' ? 'P' : counter[0];
    return `${prefix}001-${doc!.seq.toString().padStart(8, '0')}`;
}

export interface ISaleItem {
    product: Types.ObjectId | IProduct;
    variantId?: Types.ObjectId;
    quantity: number;
    price: number;
    discount: number;
    cost: number;
}

export interface ISaleCustomerSnapshot {
    nombre?: string;
    tipoDocumento?: 'DNI' | 'RUC' | 'CE';
    numeroDocumento?: string;
    telefono?: string;
    email?: string;
    direccion?: string;
}

export interface ISaleStatusHistory {
    status: SaleStatus;
    changedAt: Date;
    reason?: string;
}

export interface ISale extends Document {
    customer?: Types.ObjectId | IUser;
    customerSnapshot?: ISaleCustomerSnapshot;
    employee?: Types.ObjectId | IUser;
    cashShiftId: Types.ObjectId | ICashShift;

    items: ISaleItem[];

    subtotal: number;
    totalDiscountAmount: number;
    totalSurchargeAmount: number;
    totalPrice: number;

    receiptType: 'TICKET' | 'BOLETA' | 'FACTURA';
    receiptNumber?: string;

    status: SaleStatus;
    statusHistory: ISaleStatusHistory[];

    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    paymentId?: string;

    storeLocation?: string;
    deliveryMethod: 'PICKUP' | 'DELIVERY';

    isQuote: boolean;
    quoteExpirationDate?: Date;

    createdAt: Date;
    updatedAt: Date;
}

const saleItemSchema = new Schema<ISaleItem>({
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: Schema.Types.ObjectId },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    cost: { type: Number, default: 0, min: 0 },
}, { _id: false });

const customerSnapshotSchema = new Schema<ISaleCustomerSnapshot>({
    nombre: String,
    tipoDocumento: { type: String, enum: ['DNI', 'RUC', 'CE'] },
    numeroDocumento: String,
    telefono: String,
    email: String,
    direccion: String,
}, { _id: false });

const saleSchema = new Schema<ISale>({
    customer: { type: Schema.Types.ObjectId, ref: 'User' },
    customerSnapshot: { type: customerSnapshotSchema },
    employee: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    cashShiftId: {
        type: Schema.Types.ObjectId,
        ref: 'CashShift',
        required: [true, 'Venta requiere caja abierta']
    },

    items: { type: [saleItemSchema], required: true },

    subtotal: { type: Number, required: true, default: 0 },
    totalDiscountAmount: { type: Number, default: 0 },
    totalSurchargeAmount: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true, default: 0 },

    receiptType: {
        type: String,
        enum: ['TICKET', 'BOLETA', 'FACTURA'],
        default: 'TICKET'
    },
    receiptNumber: { type: String, unique: true },

    status: {
        type: String,
        enum: Object.values(SaleStatus),
        default: SaleStatus.COMPLETED
    },
    statusHistory: [{
        status: { type: String, enum: Object.values(SaleStatus) },
        changedAt: { type: Date, default: Date.now },
        reason: { type: String },
    }],

    paymentMethod: {
        type: String,
        enum: Object.values(PaymentMethod),
        default: PaymentMethod.CASH
    },
    paymentStatus: {
        type: String,
        enum: Object.values(PaymentStatus),
        default: PaymentStatus.APPROVED
    },
    paymentId: { type: String },

    storeLocation: { type: String },
    deliveryMethod: {
        type: String,
        enum: ['PICKUP', 'DELIVERY'],
        default: 'PICKUP'
    },

    isQuote: { type: Boolean, default: false },
    quoteExpirationDate: { type: Date },
}, {
    timestamps: true
});

saleSchema.pre<ISale>('save', function (next) {
    const itemsSubtotal = this.items.reduce((sum, item) => {
        return sum + (item.price * item.quantity) - (item.discount || 0);
    }, 0);

    this.subtotal = Math.max(0, itemsSubtotal);
    this.totalPrice = Math.max(0, this.subtotal - (this.totalDiscountAmount || 0) + (this.totalSurchargeAmount || 0));

    if (this.isNew) {
        this.statusHistory.push({ status: this.status, changedAt: new Date() });
    }

    next();
});

saleSchema.pre<ISale>('save', async function (next) {
    if (!this.isNew || this.receiptNumber) return next();

    try {
        this.receiptNumber = await nextReceiptNumber(
            this.status === SaleStatus.QUOTE ? 'PROFORMA' : this.receiptType,
            this.$session()
        );
        next();
    } catch (err: unknown) {
        next(err as any);
    }
});

saleSchema.index({ cashShiftId: 1 });
saleSchema.index({ customer: 1 });
saleSchema.index({ employee: 1 });
saleSchema.index({ createdAt: -1 });

export const Sale = mongoose.model<ISale>('Sale', saleSchema);
