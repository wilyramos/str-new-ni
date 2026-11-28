// File: backend/src/modules/attribute/attribute.schema.ts
import { z } from 'zod';
import { ATTRIBUTE_TYPES } from './attribute.model';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID inválido');
export const ATTRIBUTE_KEY_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const AttributeValueInputSchema = z.object({
    key: z.string().trim().toLowerCase().regex(ATTRIBUTE_KEY_REGEX, 'Clave de valor inválida').optional(),
    label: z.string().trim().min(1, 'El texto del valor es requerido').max(100),
    colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color hexadecimal inválido').nullable().optional(),
});

const cell = z.string().trim().max(40, 'Cada celda admite 40 caracteres');

export const SizeGuideInputSchema = z
    .object({
        columns: z.array(z.string().trim().min(1, 'Las columnas necesitan un nombre').max(40)).max(10, 'Máximo 10 columnas'),
        rows: z.array(z.object({ value: z.string().trim().min(1), cells: z.array(cell) })).max(60),
        howToMeasure: z.string().trim().max(2000).optional().default(''),
    })
    .refine((g) => g.rows.every((r) => r.cells.length === g.columns.length), {
        message: 'Cada fila de la guía debe tener una celda por columna',
    });

const attributeBody = z.object({
    label: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
    type: z.enum(ATTRIBUTE_TYPES).optional().default('select'),
    isFilterable: z.boolean().optional().default(true),
    isVariant: z.boolean().optional().default(false),
    icon: z.string().nullable().optional(),
    values: z.array(AttributeValueInputSchema).min(1, 'Debe proveer al menos un valor'),
    sizeGuide: SizeGuideInputSchema.nullable().optional(),
});

export const CreateAttributeSchema = z.object({
    body: attributeBody.extend({
        key: z.string().trim().toLowerCase().regex(ATTRIBUTE_KEY_REGEX, 'Clave inválida: use minúsculas, números y guiones').optional(),
    }),
});

// La clave es inmutable: los productos la guardan como referencia.
export const UpdateAttributeSchema = z.object({
    params: z.object({ id: objectId }),
    body: attributeBody.partial(),
});

export const AttributeIdParamSchema = z.object({
    params: z.object({ id: objectId }),
});
