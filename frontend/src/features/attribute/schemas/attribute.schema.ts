// File: frontend/src/features/attribute/schemas/attribute.schema.ts
// Contrato de atributos. Refleja el backend (/attributes/v3).
import { z } from "zod";

export const ATTRIBUTE_KEY_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// ── Valor de un atributo ───────────────────────────────────────────────────

export const AttributeValueSchema = z.object({
    key: z.string(),
    label: z.string(),
    colorHex: z.string().nullable().optional(),
});

// ── Guía de tallas (solo atributos de tipo "size") ─────────────────────────

export const ATTRIBUTE_TYPES = ["select", "color", "size"] as const;
export type AttributeType = (typeof ATTRIBUTE_TYPES)[number];

export const ATTRIBUTE_TYPE_LABELS: Record<AttributeType, string> = {
    select: "Lista de opciones",
    color: "Color",
    size: "Talla (con guía de tallas)",
};

export const SizeGuideSchema = z.object({
    columns: z.array(z.string()).default([]),
    rows: z.array(z.object({ value: z.string(), cells: z.array(z.string()).default([]) })).default([]),
    howToMeasure: z.string().optional().default(""),
});

export type SizeGuide = z.infer<typeof SizeGuideSchema>;

// ── Atributo (respuesta de la API; también llega poblado dentro de una categoría) ──

export const AttributeSchema = z.object({
    _id: z.string(),
    key: z.string(),
    label: z.string(),
    type: z.enum(ATTRIBUTE_TYPES).default("select"),
    isFilterable: z.boolean().default(true),
    isVariant: z.boolean().default(false),
    icon: z.string().nullable().optional(),
    values: z.array(AttributeValueSchema).default([]),
    sizeGuide: SizeGuideSchema.nullable().optional(),
    createdAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
});

export type Attribute = z.infer<typeof AttributeSchema>;

export const AttributeListSchema = z.array(AttributeSchema);

// ── Mutaciones (DTOs) ──────────────────────────────────────────────────────

const ValueInputSchema = z.object({
    key: z.string().trim().toLowerCase().regex(ATTRIBUTE_KEY_REGEX).optional(),
    label: z.string().trim().min(1, "El texto del valor es requerido").max(100),
    colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color hexadecimal inválido").nullable().optional(),
});

export const CreateAttributeDTOSchema = z.object({
    key: z.string().trim().toLowerCase().regex(ATTRIBUTE_KEY_REGEX, "Clave inválida: use minúsculas, números y guiones").optional(),
    label: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(100),
    type: z.enum(ATTRIBUTE_TYPES).default("select"),
    isFilterable: z.boolean().default(true),
    isVariant: z.boolean().default(false),
    icon: z.string().nullable().optional(),
    values: z.array(ValueInputSchema).min(1, "Debe proveer al menos un valor"),
    sizeGuide: z
        .object({
            columns: z.array(z.string().trim().min(1, "Las columnas de la guía necesitan nombre").max(40)).max(10, "Máximo 10 columnas"),
            rows: z.array(z.object({ value: z.string(), cells: z.array(z.string().trim().max(40)) })),
            howToMeasure: z.string().trim().max(2000).optional(),
        })
        .nullable()
        .optional(),
});

export type CreateAttributeDTO = z.input<typeof CreateAttributeDTOSchema>;

export const UpdateAttributeDTOSchema = CreateAttributeDTOSchema.omit({ key: true }).partial();
export type UpdateAttributeDTO = z.input<typeof UpdateAttributeDTOSchema>;
