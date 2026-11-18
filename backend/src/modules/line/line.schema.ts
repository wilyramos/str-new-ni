// File: backend/src/modules/line/line.schema.ts
import { z } from 'zod';
import { idParam, objectId } from '../../utils/zod-helpers';

// El formulario envía cadena vacía para los campos opcionales que no se llenan.
const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);
const optionalText = (max: number) => z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

const lineBody = z.object({
    nombre: z.string({ error: 'El nombre es requerido' }).trim().min(2, 'El nombre es muy corto').max(120),
    slug: z.preprocess(emptyToUndefined, z.string().trim().min(2, 'El slug es muy corto').max(140).optional()),
    brand: objectId('ID de marca inválido'),
    category: z.preprocess(emptyToUndefined, objectId('ID de categoría inválido').optional()),
    descripcion: optionalText(2000),
    descriptionSEO: optionalText(500),
    h1Title: optionalText(200),
    image: z.preprocess(emptyToUndefined, z.url('La imagen debe ser una URL válida').optional()),
    isActive: z.boolean().optional(),
});

export const CreateLineSchema = z.object({ body: lineBody });

export const UpdateLineSchema = z.object({
    params: idParam('id', 'ID de línea inválido').shape.params,
    body: lineBody.partial(),
});

export const GetLinesSchema = z.object({
    query: z.object({
        limit: z.coerce.number().int().min(1).max(500).default(100),
        active: z.enum(['true', 'false']).optional().transform((v) => (v === undefined ? undefined : v === 'true')),
        brand: objectId('ID de marca inválido').optional(),
    }),
});

export const LineSlugParamSchema = z.object({
    params: z.object({ slug: z.string().trim().min(1, 'El slug es requerido').max(140) }),
});

export const LineIdParamSchema = idParam('id', 'ID de línea inválido');
export const BrandIdParamSchema = idParam('brandId', 'ID de marca inválido');

export type CreateLineDto = z.infer<typeof CreateLineSchema>['body'];
export type UpdateLineDto = z.infer<typeof UpdateLineSchema>['body'];
export type GetLinesQuery = z.infer<typeof GetLinesSchema>['query'];
