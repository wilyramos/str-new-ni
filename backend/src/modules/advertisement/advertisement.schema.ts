// File: backend/src/modules/advertisement/advertisement.schema.ts
import { z } from 'zod';
import { idParam } from '../../utils/zod-helpers';
import { AD_LAYOUTS } from '../../models/advertisement.model';

// Fecha opcional: cadena vacía o null significan "sin límite".
// z.null() va primero porque z.coerce.date() convertiría null en 1970-01-01.
const optionalDate = z.preprocess(
    (value) => (value === '' ? null : value),
    z.union([z.null(), z.coerce.date({ error: 'Fecha inválida' })]).optional()
);

const adFields = z.object({
    title: z.string({ error: 'El título es obligatorio' }).trim().min(2, 'El título debe contener al menos 2 caracteres').max(150),
    subtitle: z.string().trim().max(300).optional(),
    imageUrl: z.string().trim().max(1000).optional(),
    linkTo: z.string().trim().max(500).optional(),
    layout: z.enum(AD_LAYOUTS, { error: 'El formato debe ser top_bar o modal_popup' }).default('top_bar'),
    isActive: z.boolean().optional(),
    startDate: optionalDate,
    endDate: optionalDate,
});

export const CreateAdSchema = z.object({ body: adFields });

export const UpdateAdSchema = z.object({
    params: idParam('id', 'ID de aviso inválido').shape.params,
    // En una actualización el formato no toma valor por defecto: solo cambia si se envía.
    body: adFields.extend({ layout: z.enum(AD_LAYOUTS).optional() }).partial(),
});

export const GetAdsSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),
    }),
});

export const AdIdParamSchema = idParam('id', 'ID de aviso inválido');

export type CreateAdDto = z.infer<typeof CreateAdSchema>['body'];
export type UpdateAdDto = z.infer<typeof UpdateAdSchema>['body'];
export type GetAdsQuery = z.infer<typeof GetAdsSchema>['query'];
