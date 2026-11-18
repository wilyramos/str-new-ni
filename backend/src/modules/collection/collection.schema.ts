// File: backend/src/modules/collection/collection.schema.ts
import { z } from 'zod';
import { idParam, objectId } from '../../utils/zod-helpers';
import { COLLECTION_TYPES, HOMEPAGE_LAYOUTS } from '../../models/collection.model';

// Texto opcional: null lo deja vacío (el formulario envía null al borrar un campo).
const text = (max: number) => z.string().trim().max(max).nullish();

// Fecha opcional: '' o null significan "sin límite".
const optionalDate = z.preprocess(
    (value) => (value === '' ? null : value),
    z.union([z.null(), z.coerce.date({ error: 'Fecha inválida' })]).optional()
);

const collectionFields = z.object({
    name: z.string({ error: 'El nombre es requerido' }).trim().min(1, 'El nombre es requerido').max(100),
    slug: z.string().trim().max(120).optional(),
    type: z.enum(COLLECTION_TYPES, { error: `Tipo inválido. Valores permitidos: ${COLLECTION_TYPES.join(', ')}` }),
    description: text(1000),
    image: text(1000),
    bannerImage: text(1000),
    color: text(30),
    order: z.number().int().min(0).optional(),
    startsAt: optionalDate,
    endsAt: optionalDate,
    badgeLabel: text(40),
    badgeColor: text(30),
    seoTitle: text(60),
    seoDescription: text(160),
    isActive: z.boolean().optional(),
    showInHomepage: z.boolean().optional(),
    homepageOrder: z.number().int().min(0).optional(),
    maxHomepageItems: z.number().int().min(1).max(50).optional(),
    homepageLayout: z.enum(HOMEPAGE_LAYOUTS).optional(),
});

export const CreateCollectionSchema = z.object({ body: collectionFields });

export const UpdateCollectionSchema = z.object({
    params: idParam('id', 'ID de colección inválido').shape.params,
    // isSystem y deletedAt no son editables: el schema los descarta.
    body: collectionFields.partial(),
});

const booleanQuery = z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true'));

export const GetCollectionsSchema = z.object({
    query: z.object({
        active: booleanQuery,
        homepage: booleanQuery,
        type: z.enum(COLLECTION_TYPES, { error: `Tipo inválido. Valores permitidos: ${COLLECTION_TYPES.join(', ')}` }).optional(),
    }),
});

const pagination = {
    page: z.coerce.number().int().min(1).catch(1),
    limit: z.coerce.number().int().min(1).max(100).catch(20),
};

export const GetCollectionBySlugSchema = z.object({
    params: z.object({ slug: z.string().trim().min(1).max(120) }),
    query: z.object(pagination),
});

export const GetCollectionProductsSchema = z.object({
    params: idParam('id', 'ID de colección inválido').shape.params,
    query: z.object(pagination),
});

export const AddProductsSchema = z.object({
    params: idParam('id', 'ID de colección inválido').shape.params,
    body: z.object({
        productIds: z.array(objectId('ID de producto inválido')).min(1, 'productIds debe ser un arreglo no vacío'),
    }),
});

export const RemoveProductSchema = z.object({
    params: z.object({
        id: objectId('ID de colección inválido'),
        productId: objectId('ID de producto inválido'),
    }),
});

export const ReorderCollectionsSchema = z.object({
    body: z.object({
        orderedIds: z.array(objectId('ID de colección inválido')).min(1, 'orderedIds debe ser un arreglo de IDs no vacío'),
    }),
});

export const CollectionIdParamSchema = idParam('id', 'ID de colección inválido');

export type CreateCollectionDto = z.infer<typeof CreateCollectionSchema>['body'];
export type UpdateCollectionDto = z.infer<typeof UpdateCollectionSchema>['body'];
export type GetCollectionsQuery = z.infer<typeof GetCollectionsSchema>['query'];
export type PaginationQuery = { page: number; limit: number };
