// File: backend/src/modules/brand/brand.schema.ts
import { z } from 'zod';
import { idParam } from '../../utils/zod-helpers';

// El logo es una URL; el formulario envía cadena vacía cuando no hay logo.
const logo = z
    .union([z.url('El logo debe ser una URL válida'), z.literal('')])
    .optional()
    .transform((value) => value || undefined);

const brandBody = z.object({
    nombre: z.string({ error: 'El nombre es requerido' }).trim().min(1, 'El nombre es requerido').max(100),
    descripcion: z
        .string({ error: 'La descripción es requerida' })
        .trim()
        .min(1, 'La descripción es requerida')
        .max(500),
    logo,
});

export const CreateBrandSchema = z.object({ body: brandBody });

export const UpdateBrandSchema = z.object({
    params: idParam('id', 'ID de marca inválido').shape.params,
    body: brandBody,
});

export const BrandSlugParamSchema = z.object({
    params: z.object({ slug: z.string().trim().min(1, 'El slug es requerido').max(120) }),
});

export type BrandInputDto = z.infer<typeof brandBody>;
