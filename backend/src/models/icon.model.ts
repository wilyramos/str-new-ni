// File: backend/src/modules/icon/icon.model.ts
// Íconos reutilizables (p. ej. en las especificaciones de producto).

import mongoose, { Schema, Types } from 'mongoose';

// Tipo plano del dominio (no extiende Document).
export interface IIcon {
    _id: Types.ObjectId;
    key: string;              // Identificador único usado en Product.especificaciones.icon
    nombre: string;           // Etiqueta visible para el administrador
    mediaId: Types.ObjectId;  // Archivo en la biblioteca de medios (Cloudinary)
    iconUrl: string;          // Copia de Media.secureUrl para leer sin populate
    grupo: string;            // Agrupación en el selector (ej: 'confianza', 'tecnico')
    isActive: boolean;
    order: number;
    deletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const iconSchema = new Schema<IIcon>(
    {
        key: { type: String, required: true, trim: true, lowercase: true },
        nombre: { type: String, required: true, trim: true },
        mediaId: { type: Schema.Types.ObjectId, ref: 'Media', required: true },
        iconUrl: { type: String, required: true, trim: true },
        grupo: { type: String, trim: true, lowercase: true, default: 'general' },
        isActive: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
        deletedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

// Clave única solo entre los íconos no eliminados
iconSchema.index({ key: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
iconSchema.index({ isActive: 1, deletedAt: 1, order: 1 });
iconSchema.index({ grupo: 1, isActive: 1, deletedAt: 1 });

export default mongoose.model<IIcon>('Icon', iconSchema);
