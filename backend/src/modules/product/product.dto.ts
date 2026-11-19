// File: backend/src/modules/product/product.dto.ts
// Contrato de escritura de productos (alta y edición). Espejo de frontend/features/product/schemas/product.schema.ts.
import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID inválido');

export const SpecificationSchema = z.object({
    key: z.string().min(1, 'La clave es obligatoria'),
    value: z.string().min(1, 'El valor es obligatorio'),
    icon: z.string().nullable().optional(),
    isFeatured: z.boolean().optional().default(false),
});

export const ProductAttributeDetailSchema = z.object({
    value: z.string().min(1, 'El valor es obligatorio'),
    icon: z.string().nullable().optional(),
    isFeatured: z.boolean().optional().default(false),
});

export const VariantWriteSchema = z.object({
    _id: z.string().optional(),
    variantId: z.string().optional(),
    nombre: z.string().optional(),
    precio: z.number().min(0, 'El precio no puede ser negativo').optional(),
    precioComparativo: z.number().min(0).optional(),
    costo: z.number().min(0).optional(),
    stock: z.number().min(0).default(0),
    sku: z.string().optional(),
    barcode: z.string().optional(),
    imagenes: z.array(z.string()).default([]),
    atributos: z.record(z.string(), z.string()).default({}),
});

export const DimensionsSchema = z.object({
    length: z.number().min(0).default(0),
    width: z.number().min(0).default(0),
    height: z.number().min(0).default(0),
});

// Campos sin valores por defecto: en edición, un campo ausente NO debe reiniciarse.
const productFields = z.object({
    nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
    slug: z.string().optional(),
    descripcion: z.string().optional(),
    precio: z.number().min(0, 'El precio no puede ser negativo').optional(),
    precioComparativo: z.number().min(0, 'El precio comparativo no puede ser negativo').optional(),
    costo: z.number().min(0, 'El costo no puede ser negativo').optional(),
    imagenes: z.array(z.string().url('Debe ser una URL válida')).optional(),
    categoria: objectId,
    stock: z.number().min(0, 'El stock no puede ser negativo').optional(),
    diasEnvio: z.number().min(1, 'Los días de envío deben ser un número positivo').optional(),
    sku: z.string().optional(),
    barcode: z.string().optional(),
    isActive: z.boolean().optional(),
    esDestacado: z.boolean().optional(),
    esNuevo: z.boolean().optional(),
    isFrontPage: z.boolean().optional(),
    atributos: z.record(z.string(), z.string()).optional(),
    atributosDetalle: z.record(z.string(), ProductAttributeDetailSchema).optional(),
    especificaciones: z
        .array(SpecificationSchema)
        .optional()
        .refine((specs) => {
            if (!specs) return true;
            const keys = specs.map((s) => s.key.toLowerCase());
            return new Set(keys).size === keys.length;
        }, { message: 'No se permiten claves duplicadas en las especificaciones' }),
    brand: objectId.optional(),
    line: objectId.optional(),
    variants: z.array(VariantWriteSchema).optional(),
    complementarios: z.array(objectId).optional(),
    tags: z.array(z.string()).optional(),
    weight: z.number().min(0, 'El peso no puede ser negativo').optional(),
    dimensions: DimensionsSchema.optional(),
    metaTitle: z.string().max(60, 'El metaTitle no puede superar los 60 caracteres').optional(),
    metaDescription: z.string().max(160, 'La metaDescription no puede superar los 160 caracteres').optional(),
    collections: z.array(objectId).optional(),
});

// Alta: aquí sí se aplican los valores por defecto.
const productBody = productFields.extend({
    precio: z.number().min(0, 'El precio no puede ser negativo').default(0),
    isActive: z.boolean().default(true),
    esDestacado: z.boolean().default(false),
    esNuevo: z.boolean().default(false),
    isFrontPage: z.boolean().default(false),
    complementarios: z.array(objectId).default([]),
    tags: z.array(z.string()).default([]),
    collections: z.array(objectId).default([]),
});

/** Alta: todos los campos de la base. */
export const CreateProductSchema = z.object({ body: productBody });

/** Edición: parcial, con el id en la ruta. */
export const UpdateProductSchema = z.object({
    params: z.object({ id: objectId }),
    body: productFields.partial(), // sin defaults
});
