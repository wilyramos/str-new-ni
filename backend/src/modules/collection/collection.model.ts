// File: backend/src/modules/collection/collection.model.ts
// Colecciones de productos (destacados, ofertas, temporadas...) y su presencia en el inicio.

import mongoose, { Schema, Types } from 'mongoose';

export const COLLECTION_TYPES = [
    'featured',       // Curaduría editorial / Selección de expertos
    'new_arrivals',   // Novedades e ingresos recientes
    'best_sellers',   // Los más vendidos
    'on_sale',        // Productos en oferta
    'promotion',      // Promociones comerciales generales
    'theme',          // Agrupaciones por nicho (Ej: Especial Gamer)
    'editorial',      // Bloques de contenido especial
    'seasonal',       // Temporadas (Black Friday, Navidad...)
] as const;

export const HOMEPAGE_LAYOUTS = ['grid', 'carousel'] as const;

export type CollectionType = (typeof COLLECTION_TYPES)[number];
export type HomepageLayoutType = (typeof HOMEPAGE_LAYOUTS)[number];

// Tipo plano del dominio (no extiende Document).
export interface ICollection {
    _id: Types.ObjectId;
    name: string;
    slug: string;
    type: CollectionType;
    description?: string | null;
    image?: string | null;
    bannerImage?: string | null;
    color?: string | null;
    order: number;
    startsAt?: Date | null;
    endsAt?: Date | null;
    badgeLabel?: string | null;
    badgeColor?: string | null;
    seoTitle?: string | null;
    seoDescription?: string | null;
    isActive: boolean;
    isSystem: boolean;          // Colecciones fijas del sistema: no se eliminan
    showInHomepage: boolean;
    homepageOrder: number;
    maxHomepageItems: number;   // Límite de productos en su sección del inicio
    homepageLayout: HomepageLayoutType;
    deletedAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const collectionSchema = new Schema<ICollection>(
    {
        name: { type: String, required: true, trim: true },
        slug: { type: String, required: true, trim: true },
        type: { type: String, required: true, enum: COLLECTION_TYPES },
        description: { type: String, trim: true },
        image: { type: String, trim: true },
        bannerImage: { type: String, trim: true },
        color: { type: String, trim: true },
        order: { type: Number, default: 0 },
        startsAt: { type: Date, default: null },
        endsAt: { type: Date, default: null },
        badgeLabel: { type: String, trim: true },
        badgeColor: { type: String, trim: true },
        seoTitle: { type: String, trim: true, maxlength: 60 },
        seoDescription: { type: String, trim: true, maxlength: 160 },
        isActive: { type: Boolean, default: true },
        isSystem: { type: Boolean, default: false },
        showInHomepage: { type: Boolean, default: false },
        homepageOrder: { type: Number, default: 0 },
        maxHomepageItems: { type: Number, default: 8, min: 1, max: 50 },
        homepageLayout: { type: String, enum: HOMEPAGE_LAYOUTS, default: 'grid' },
        deletedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

// Unicidad solo entre las colecciones no eliminadas
collectionSchema.index({ slug: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
collectionSchema.index({ name: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });

collectionSchema.index({ isActive: 1, deletedAt: 1, type: 1, order: 1 });
collectionSchema.index({ slug: 1, isActive: 1, deletedAt: 1 });
collectionSchema.index({ showInHomepage: 1, isActive: 1, deletedAt: 1, homepageOrder: 1 });

const Collection = mongoose.model<ICollection>('Collection', collectionSchema);
export default Collection;
