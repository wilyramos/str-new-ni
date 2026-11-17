// File: backend/src/modules/media/media.model.ts
// Biblioteca de medios: registro de cada archivo subido a Cloudinary.

import { Schema, Types, model } from 'mongoose';

export const MEDIA_FOLDERS = ['products', 'banners', 'brands', 'avatars', 'collections', 'general'] as const;
export const RESOURCE_TYPES = ['image', 'video'] as const;

export type MediaFolder = (typeof MEDIA_FOLDERS)[number];
export type ResourceType = (typeof RESOURCE_TYPES)[number];

// Tipo plano del dominio (no extiende Document).
export interface IMedia {
    _id: Types.ObjectId;
    publicId: string;       // public_id completo en Cloudinary (incluye la carpeta)
    secureUrl: string;      // URL HTTPS de Cloudinary
    folder: MediaFolder;
    resourceType: ResourceType;
    format: string;         // webp, mp4, etc.
    bytes: number;
    width?: number;
    height?: number;
    duration?: number;      // solo video, en segundos
    uploadedBy?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const mediaSchema = new Schema<IMedia>(
    {
        publicId: { type: String, required: true, unique: true },
        secureUrl: { type: String, required: true },
        folder: { type: String, enum: MEDIA_FOLDERS, required: true, index: true },
        resourceType: { type: String, enum: RESOURCE_TYPES, required: true },
        format: { type: String, required: true },
        bytes: { type: Number, required: true },
        width: { type: Number },
        height: { type: Number },
        duration: { type: Number },
        uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
);

export const Media = model<IMedia>('Media', mediaSchema);
