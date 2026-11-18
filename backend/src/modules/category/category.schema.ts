// File: backend/src/modules/category/category.schema.ts
import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID inválido');

// Lista de IDs de atributos existentes (sin duplicados)
export const AttributeIdsSchema = z
    .array(objectIdSchema)
    .optional()
    .default([])
    .refine((ids) => new Set(ids).size === ids.length, 'Hay atributos duplicados en la categoría');

export const CreateCategorySchema = z.object({
    body: z.object({
        nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
        descripcion: z.string().optional(),
        slug: z.string().optional(),
        parent: z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID de categoría padre inválido').nullable().optional(),
        image: z.string().optional(),
        isActive: z.boolean().optional().default(true),
        order: z.number().int().optional().default(0),
        attributeIds: AttributeIdsSchema,
    })
});

export const UpdateCategorySchema = z.object({
    params: z.object({
        id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID inválido')
    }),
    body: CreateCategorySchema.shape.body.partial(),
});

export const BulkStatusSchema = z.object({
    body: z.object({
        ids: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID inválido')).min(1, 'Debe seleccionar al menos un registro'),
        isActive: z.boolean(),
    })
});

export const BulkDeleteSchema = z.object({
    body: z.object({
        ids: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID inválido')).min(1, 'Debe seleccionar al menos un registro'),
    })
});

export const ReorderCategoriesSchema = z.object({
    body: z.object({
        items: z.array(
            z.object({
                id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID inválido'),
                order: z.number().int(),
                parent: z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID inválido').nullable().optional(),
            })
        ).min(1, 'Debe proveer elementos a ordenar'),
    })
});