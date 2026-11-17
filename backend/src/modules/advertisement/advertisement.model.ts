// File: backend/src/modules/advertisement/advertisement.model.ts
import { Schema, Types, model } from 'mongoose';

export const AD_LAYOUTS = ['top_bar', 'modal_popup'] as const;
export type AdLayoutType = (typeof AD_LAYOUTS)[number];

// Tipo plano del dominio (no extiende Document).
export interface IAdvertisement {
    _id: Types.ObjectId;
    title: string;          // Nombre identificador interno o título del aviso
    subtitle?: string;      // Texto secundario o descripción corta
    imageUrl?: string;      // Imagen (obligatoria para modal_popup, opcional para top_bar)
    linkTo?: string;        // Ruta de redirección (ej: "/shop/ofertas")
    layout: AdLayoutType;   // Formato de renderizado
    isActive: boolean;      // Encendido/apagado manual
    startDate?: Date | null; // Desde cuándo se muestra (null = sin límite)
    endDate?: Date | null;   // Hasta cuándo se muestra (null = sin límite)
    createdAt: Date;
    updatedAt: Date;
}

const AdvertisementSchema = new Schema<IAdvertisement>(
    {
        title: { type: String, required: true, trim: true },
        subtitle: { type: String, trim: true },
        imageUrl: { type: String },
        linkTo: { type: String, trim: true },
        layout: { type: String, required: true, enum: AD_LAYOUTS, default: 'top_bar' },
        isActive: { type: Boolean, default: true },
        startDate: { type: Date },
        endDate: { type: Date },
    },
    { timestamps: true }
);

// Para recuperar rápido los avisos vigentes y activos
AdvertisementSchema.index({ isActive: 1, layout: 1, startDate: 1, endDate: 1 });

export const Advertisement = model<IAdvertisement>('Advertisement', AdvertisementSchema);
