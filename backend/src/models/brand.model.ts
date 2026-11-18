// File: backend/src/modules/brand/brand.model.ts

import mongoose, { Schema, Types } from 'mongoose';

// Tipo plano del dominio (no extiende Document).
export interface IBrand {
    _id: Types.ObjectId;
    nombre: string;
    slug: string;
    descripcion?: string;
    logo?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export const brandSchema = new Schema<IBrand>(
    {
        nombre: { type: String, required: true, trim: true },
        slug: { type: String, trim: true, unique: true },
        descripcion: { type: String, trim: true },
        logo: { type: String, trim: true },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export default mongoose.model<IBrand>('Brand', brandSchema);
