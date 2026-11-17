// File: backend/src/modules/purchase/purchase.model.ts
import mongoose, { Schema, Types } from 'mongoose';
import { Counter } from '../../models/Counter';

// Tipos planos del dominio (no extienden Document).

export interface IPurchaseItem {
    productId: Types.ObjectId;
    quantity: number;
    priceUnit: number;
    totalPrice: number; // quantity * priceUnit
}

export interface IPurchase {
    _id: Types.ObjectId;
    numeroCompra: number; // correlativo automático
    proveedor: string;
    items: IPurchaseItem[];
    total: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface PurchaseProductSummary {
    _id: Types.ObjectId;
    nombre: string;
    sku?: string;
    barcode?: string;
    imagenes?: string[];
}

/** Compra con los datos básicos de cada producto ya resueltos (null si fue eliminado). */
export type PurchaseWithProducts = Omit<IPurchase, 'items'> & {
    items: (Omit<IPurchaseItem, 'productId'> & { productId: PurchaseProductSummary | null })[];
};

const purchaseItemSchema = new Schema<IPurchaseItem>(
    {
        productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true, min: 1 },
        priceUnit: { type: Number, required: true, min: 0 },
        totalPrice: { type: Number, required: true, min: 0 },
    },
    { _id: false }
);

const purchaseSchema = new Schema<IPurchase>(
    {
        numeroCompra: { type: Number, unique: true },
        proveedor: { type: String, required: true, trim: true },
        items: { type: [purchaseItemSchema], required: true },
        total: { type: Number, required: true, min: 0 },
    },
    { timestamps: true }
);

// Genera el número de compra correlativo al crear.
purchaseSchema.pre('save', async function (next) {
    if (this.isNew) {
        const counter = await Counter.findOneAndUpdate(
            { name: 'PURCHASE' },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );
        this.numeroCompra = counter.seq;
    }
    next();
});

export const Purchase = mongoose.model<IPurchase>('Purchase', purchaseSchema);
