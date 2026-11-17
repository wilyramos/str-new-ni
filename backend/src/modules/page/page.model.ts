// File: backend/src/modules/page/page.model.ts
// Páginas institucionales editables (términos, devoluciones, soporte...).

import { Schema, Types, model } from 'mongoose';

export interface IPageSeo {
    metaTitle?: string;
    metaDescription?: string;
}

// Tipo plano del dominio (no extiende Document).
export interface IPage {
    _id: Types.ObjectId;
    title: string;
    slug: string;
    content: string;
    isActive: boolean;
    seo?: IPageSeo;
    createdAt: Date;
    updatedAt: Date;
}

const PageSchema = new Schema<IPage>(
    {
        title: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
        content: { type: String, required: true },
        isActive: { type: Boolean, default: true },
        seo: {
            metaTitle: { type: String, trim: true },
            metaDescription: { type: String, trim: true },
        },
    },
    { timestamps: true }
);

PageSchema.index({ slug: 1, isActive: 1 });

export const Page = model<IPage>('Page', PageSchema);
