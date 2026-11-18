// File: backend/src/modules/sliderbanner/sliderbanner.schema.ts
import { z } from 'zod';
import { idParam, objectId } from '../../utils/zod-helpers';
import { SLIDER_LAYOUTS, SLIDER_OBJECT_FITS, SLIDER_THEMES } from '../../models/slider-banner.model';

// El formulario envía cadena vacía para los textos opcionales sin llenar.
const text = (max: number) =>
    z.preprocess((value) => (value === '' || value === null ? undefined : value), z.string().trim().max(max).optional());

const media = z.object({
    imageUrl: text(1000),
    mobileImageUrl: text(1000),
    videoUrl: text(1000),
    objectFit: z.enum(SLIDER_OBJECT_FITS).optional(),
});

const price = z.object({
    current: z.number().min(0, 'Precio inválido').optional(),
    compare: z.number().min(0, 'Precio inválido').optional(),
    label: text(50),
    suffix: text(30),
});

const design = z.object({
    layout: z.enum(SLIDER_LAYOUTS, { error: 'Diseño inválido' }).default('default'),
    theme: z.enum(SLIDER_THEMES).optional(),
    bgColor: text(30),
    accentColor: text(30),
    textColor: text(30),
});

const countdown = z.object({
    endsAt: z.coerce.date({ error: 'Fecha de cuenta regresiva inválida' }).optional(),
    label: text(80),
    showDays: z.boolean().optional(),
});

const schedule = z.object({
    startsAt: z.coerce.date({ error: 'Fecha de inicio inválida' }).optional(),
    endsAt: z.coerce.date({ error: 'Fecha de fin inválida' }).optional(),
});

const bannerFields = z.object({
    title: z.string({ error: 'El título es requerido' }).trim().min(1, 'El título es requerido').max(150),
    subtitle: text(200),
    description: text(1000),
    terms: text(1000),
    price: price.optional(),
    destUrl: text(500),
    openInNewTab: z.boolean().optional(),
    media: media.optional(),
    design: design.optional(),
    countdown: countdown.optional(),
    schedule: schedule.optional(),
    isActive: z.boolean().optional(),
    order: z.number().int().min(0).optional(),
});

export const CreateBannerSchema = z.object({ body: bannerFields });

export const UpdateBannerSchema = z.object({
    params: idParam('id', 'ID de banner inválido').shape.params,
    body: bannerFields.partial(),
});

export const GetBannersSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),
        isActive: z
            .enum(['true', 'false'])
            .optional()
            .transform((value) => (value === undefined ? undefined : value === 'true')),
        search: z.string().trim().max(100).optional(),
    }),
});

export const ReorderBannersSchema = z.object({
    body: z.object({
        items: z
            .array(z.object({ id: objectId('ID de banner inválido'), order: z.number().int().min(0) }))
            .min(1, 'El cuerpo debe contener un array "items" no vacío'),
    }),
});

export const BannerIdParamSchema = idParam('id', 'ID de banner inválido');

export type CreateBannerDto = z.infer<typeof CreateBannerSchema>['body'];
export type UpdateBannerDto = z.infer<typeof UpdateBannerSchema>['body'];
export type GetBannersQuery = z.infer<typeof GetBannersSchema>['query'];
export type ReorderItem = z.infer<typeof ReorderBannersSchema>['body']['items'][number];
