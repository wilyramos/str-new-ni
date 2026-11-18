// File: backend/src/modules/icon/icon.schema.ts
import { z } from 'zod';
import { idParam, objectId } from '../../utils/zod-helpers';

const iconFields = z.object({
    key: z
        .string({ error: 'La clave es obligatoria' })
        .trim()
        .toLowerCase()
        .min(1, 'La clave es obligatoria')
        .max(60),
    nombre: z.string({ error: 'El nombre es obligatorio' }).trim().min(1, 'El nombre es obligatorio').max(100),
    mediaId: objectId('ID de Media inválido'),
    grupo: z.string().trim().toLowerCase().max(50).optional(),
    order: z.coerce.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
});

export const CreateIconSchema = z.object({ body: iconFields });

export const UpdateIconSchema = z.object({
    params: idParam('id', 'ID de ícono inválido').shape.params,
    body: iconFields.partial(),
});

export const ListIconsSchema = z.object({
    query: z.object({
        includeInactive: z
            .enum(['true', 'false'])
            .optional()
            .transform((value) => value === 'true'),
    }),
});

export const IconIdParamSchema = idParam('id', 'ID de ícono inválido');

export type CreateIconDto = z.infer<typeof CreateIconSchema>['body'];
export type UpdateIconDto = z.infer<typeof UpdateIconSchema>['body'];
