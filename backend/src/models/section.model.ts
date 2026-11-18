// File: backend/src/modules/section/section.model.ts
// Secciones configurables de la página de inicio.

import { Schema, Types, model } from 'mongoose';

export const SECTION_TYPES = ['featured_collections', 'product_grid', 'rich_text'] as const;
export const VIDEO_ASPECT_RATIOS = ['9:16', '1:1', '16:9'] as const;
export const MAX_SECTION_BLOCKS = 8;

export type SectionType = (typeof SECTION_TYPES)[number];
export type VideoAspectRatio = (typeof VIDEO_ASPECT_RATIOS)[number];

export interface ISectionBlock {
    title?: string;
    subtitle?: string;
    imageUrl?: string;
    videoUrl?: string;
    aspectRatio: VideoAspectRatio;
    linkTo?: string;
    productId?: Types.ObjectId;
}

export interface ISectionSettings {
    bodyText?: string;    // Solo para rich_text
    gridColumns?: number;
}

// Tipo plano del dominio (no extiende Document).
export interface ISection {
    _id: Types.ObjectId;
    title: string;
    slug: string;
    type: SectionType;
    order: number;
    isActive: boolean;
    settings: ISectionSettings;
    blocks: ISectionBlock[];
    createdAt: Date;
    updatedAt: Date;
}

const SectionSchema = new Schema<ISection>(
    {
        title: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
        type: { type: String, required: true, enum: SECTION_TYPES },
        order: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true },
        settings: {
            bodyText: { type: String },
            gridColumns: { type: Number, default: 4 },
        },
        blocks: {
            type: [
                {
                    title: { type: String, trim: true },
                    subtitle: { type: String, trim: true },
                    imageUrl: { type: String },
                    videoUrl: { type: String, default: '' },
                    aspectRatio: { type: String, enum: VIDEO_ASPECT_RATIOS, default: '16:9' },
                    linkTo: { type: String },
                    productId: { type: Schema.Types.ObjectId, ref: 'Product' },
                },
            ],
            validate: {
                validator: (blocks: ISectionBlock[]) => blocks.length <= MAX_SECTION_BLOCKS,
                message: `La sección excede el límite de ${MAX_SECTION_BLOCKS} bloques de contenido.`,
            },
        },
    },
    { timestamps: true }
);

SectionSchema.index({ isActive: 1, order: 1 });

export const Section = model<ISection>('Section', SectionSchema);
