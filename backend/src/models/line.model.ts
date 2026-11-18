// File: backend/src/modules/line/line.model.ts

import mongoose, { Schema, Types } from 'mongoose';

// Tipo plano del dominio (no extiende Document).
export interface IProductLine {
    _id: Types.ObjectId;
    nombre: string;
    slug: string;
    descripcion?: string;
    image?: string;
    brand: Types.ObjectId;
    category?: Types.ObjectId;
    descriptionSEO?: string;
    h1Title?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

type Ref = { _id: Types.ObjectId; nombre: string; slug: string };

/** Línea con marca y categoría resueltas (null si fueron eliminadas). */
export type ProductLineWithRefs = Omit<IProductLine, 'brand' | 'category'> & {
    brand: (Ref & { logo?: string }) | null;
    category?: Ref | null;
};

const productLineSchema = new Schema<IProductLine>(
    {
        nombre: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
        descripcion: { type: String, trim: true },
        image: { type: String, trim: true },

        brand: { type: Schema.Types.ObjectId, ref: 'Brand', required: true, index: true },
        category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },

        descriptionSEO: { type: String, trim: true },
        h1Title: { type: String, trim: true },

        isActive: { type: Boolean, default: true },
    },
    {
        timestamps: true,
        collection: 'lines',
    }
);

productLineSchema.index({ brand: 1, slug: 1 });

// El modelo se registra como 'ProductLine' porque así lo referencian Product y Discount.
export default mongoose.model<IProductLine>('ProductLine', productLineSchema);
