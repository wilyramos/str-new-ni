// File: frontend/src/modules/section/section.schema.ts

import { z } from "zod";

// ============================================================================
// ── ENUMS DE CONTROL (Espejo del Backend)
// ============================================================================

export const SectionTypeEnum = z.enum([
    'featured_collections',
    'product_grid',
    'rich_text'
]);
export type SectionType = z.infer<typeof SectionTypeEnum>;

export const VideoAspectRatioEnum = z.enum([
    '9:16',
    '1:1',
    '16:9'
]);
export type VideoAspectRatio = z.infer<typeof VideoAspectRatioEnum>;

// ============================================================================
// ── SUB-SCHEMAS DE SOPORTE
// ============================================================================

export const SectionSettingsSchema = z.object({
    bodyText: z.string().optional(),
    gridColumns: z.coerce.number().int().min(1).max(8).default(4)
});

/**
 * Referencia simplificada del producto devuelto por el populate del Backend.
 */
export const ProductRefSchema = z.object({
    _id: z.string(),
    nombre: z.string().trim().optional().or(z.null()),
    precio: z.number().min(0).optional().or(z.null()),
    imagenes: z.array(z.string()).optional().default([]),
    slug: z.string().trim().optional().or(z.null()),
    stock: z.number().int().optional().or(z.null()),
});
export type ProductRef = z.infer<typeof ProductRefSchema>;

/**
 * Bloque de contenido flexible optimizado para Imágenes y Videos con Proporción de Aspecto.
 */
export const SectionBlockSchema = z.object({
    _id: z.string().optional(),
    title: z.string().trim().optional().or(z.literal('')),
    subtitle: z.string().trim().optional().or(z.literal('')),
    imageUrl: z.string().optional().or(z.literal('')),
    videoUrl: z.string().optional().or(z.literal('')),
    aspectRatio: VideoAspectRatioEnum.default('16:9'),
    linkTo: z.string().trim().optional().or(z.literal('')),
    productId: z.union([
        z.string(),
        ProductRefSchema,
        z.literal(''),
        z.null()
    ]).optional().nullable()
});
export type SectionBlock = z.infer<typeof SectionBlockSchema>;

// ============================================================================
// ── 1. DTO PARA CREAR / ACTUALIZAR SECCIÓN (REQUEST → Backend)
// ============================================================================

export const CreateSectionDTOSchema = z.object({
    title: z.string().trim().min(2, 'El título es obligatorio (mín. 2 caracteres)'),
    type: SectionTypeEnum,
    order: z.coerce.number().int().nonnegative('El orden debe ser 0 o mayor').default(0),
    isActive: z.boolean().default(true),
    settings: SectionSettingsSchema,
    blocks: z.array(SectionBlockSchema)
        .default([])
        .refine((val) => val.length <= 8, {
            message: "La sección no puede contener más de 8 bloques de contenido."
        })
});

// ============================================================================
// ── 2. SECCIÓN COMPLETA (Estructura de la Entidad Base)
// ============================================================================

export const SectionResponseSchema = z.object({
    _id: z.string(),
    title: z.string().trim(),
    slug: z.string().trim(),
    type: SectionTypeEnum,
    order: z.number().int().default(0),
    isActive: z.boolean().default(true),
    settings: SectionSettingsSchema.default({}),
    blocks: z.array(SectionBlockSchema).default([]),
    createdAt: z.preprocess((val) => (typeof val === "string" ? new Date(val) : val), z.date()).optional(),
    updatedAt: z.preprocess((val) => (typeof val === "string" ? new Date(val) : val), z.date()).optional()
});
export type SectionResponse = z.infer<typeof SectionResponseSchema>;

// ============================================================================
// ── 3. RESPUESTAS EXACTAS DE LA API (RESPONSE ← Backend)
// ============================================================================

export const SectionSingleResponseSchema = SectionResponseSchema;

export const SectionListResponseSchema = z.array(SectionResponseSchema);

export const SectionPaginatedApiResponseSchema = z.object({
    success: z.boolean(),
    data: z.array(SectionResponseSchema),
    meta: z.object({
        total: z.number(),
        page: z.number(),
        pages: z.number(),
        limit: z.number()
    })
});
export type SectionPaginatedApiResponse = z.infer<typeof SectionPaginatedApiResponseSchema>;

// ============================================================================
// ── 4. LABELS Y MAPEOS PARA MÓDULOS DE UI (Frontend Helpers)
// ============================================================================

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
    featured_collections: 'Grilla de Colecciones / Imágenes / Videos',
    product_grid: 'Cuadrícula de Productos',
    rich_text: 'Contenido de Texto Enriquecido',
};

export const SECTION_TYPE_COLORS: Record<SectionType, string> = {
    featured_collections: 'indigo',
    product_grid: 'emerald',
    rich_text: 'amber',
};