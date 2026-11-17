// File: backend/src/modules/page/page.schema.ts
// Mismas reglas que el formulario del panel (frontend/src/modules/page/page.schema.ts).
import { z } from 'zod';
import { idParam } from '../../utils/zod.helpers';

const seo = z.object({
    metaTitle: z.string().trim().max(60, 'El título SEO no debe superar los 60 caracteres.').optional(),
    metaDescription: z.string().trim().max(160, 'La descripción SEO no debe superar los 160 caracteres.').optional(),
});

const pageFields = z.object({
    title: z
        .string({ error: 'El título de la página es obligatorio.' })
        .trim()
        .min(3, 'El título debe tener al menos 3 caracteres.')
        .max(100, 'El título no debe superar los 100 caracteres.'),
    // Vacío = se genera a partir del título.
    slug: z.string().trim().max(120).optional(),
    content: z.string({ error: 'El contenido es obligatorio.' }).min(10, 'El contenido debe tener al menos 10 caracteres.'),
    isActive: z.boolean().optional(),
    seo: seo.optional(),
});

export const CreatePageSchema = z.object({ body: pageFields });

export const UpdatePageSchema = z.object({
    params: idParam('id', 'El identificador de página tiene un formato inválido.').shape.params,
    body: pageFields.partial(),
});

export const GetPagesSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),
    }),
});

export const PageSlugParamSchema = z.object({
    params: z.object({ slug: z.string().trim().min(1).max(120) }),
});

export const PageIdParamSchema = idParam('id', 'El identificador de página tiene un formato inválido.');

export type CreatePageDto = z.infer<typeof CreatePageSchema>['body'];
export type UpdatePageDto = z.infer<typeof UpdatePageSchema>['body'];
export type GetPagesQuery = z.infer<typeof GetPagesSchema>['query'];
