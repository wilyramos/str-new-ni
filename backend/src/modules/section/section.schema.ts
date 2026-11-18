// File: backend/src/modules/section/section.schema.ts
import { z } from 'zod';
import { idParam, objectId } from '../../utils/zod-helpers';
import { MAX_SECTION_BLOCKS, SECTION_TYPES, VIDEO_ASPECT_RATIOS } from '../../models/section.model';

const emptyToUndefined = (value: unknown) => (value === '' || value === null ? undefined : value);
const text = (max: number) => z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

const block = z.object({
    title: text(150),
    subtitle: text(300),
    imageUrl: text(1000),
    videoUrl: text(1000),
    aspectRatio: z.enum(VIDEO_ASPECT_RATIOS).default('16:9'),
    linkTo: text(500),
    // El editor envía cadena vacía cuando el bloque no tiene producto.
    productId: z.preprocess(emptyToUndefined, objectId('Identificador de producto inválido').optional()),
});

const settings = z.object({
    bodyText: z.string().max(20000).optional(),
    gridColumns: z.coerce.number().int().min(1).max(8).optional(),
});

const sectionFields = z.object({
    title: z.string({ error: 'El título es requerido' }).trim().min(1, 'El título es requerido').max(150),
    type: z.enum(SECTION_TYPES, { error: 'Tipo de sección inválido' }),
    order: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
    settings: settings.optional(),
    blocks: z
        .array(block)
        .max(MAX_SECTION_BLOCKS, `La sección no puede contener más de ${MAX_SECTION_BLOCKS} bloques de contenido.`)
        .optional(),
});

export const CreateSectionSchema = z.object({ body: sectionFields });

export const UpdateSectionSchema = z.object({
    params: idParam('id', 'El identificador de sección es inválido.').shape.params,
    body: sectionFields.partial(),
});

export const GetSectionsSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),
    }),
});

export const ReorderSectionsSchema = z.object({
    body: z.object({
        orders: z
            .array(z.object({ id: objectId('ID de sección inválido'), order: z.number().int().min(0) }))
            .min(1, 'Debe enviar al menos una sección para reordenar.'),
    }),
});

export const SectionSlugParamSchema = z.object({
    params: z.object({ slug: z.string().trim().min(1).max(160) }),
});

export const SectionIdParamSchema = idParam('id', 'El identificador de sección es inválido.');

export type SectionBlockDto = z.infer<typeof block>;
export type CreateSectionDto = z.infer<typeof CreateSectionSchema>['body'];
export type UpdateSectionDto = z.infer<typeof UpdateSectionSchema>['body'];
export type GetSectionsQuery = z.infer<typeof GetSectionsSchema>['query'];
export type ReorderSectionItem = z.infer<typeof ReorderSectionsSchema>['body']['orders'][number];
