// File: frontend/src/schemas/category.schema.ts
// Contrato único de categorías. Refleja el backend v3 (/categories/v3).
import { z } from "zod";

// Los atributos son definiciones globales (features/attribute). La categoría los referencia
// y el backend los devuelve poblados en `attributeIds`.
import { AttributeSchema, type Attribute } from "@/features/attribute/schemas/attribute.schema";

export type CategoryAttribute = Attribute;

// ── 2. Padre (cuando el listado viene poblado) ─────────────────────────────

export const CategoryParentSchema = z.object({
    _id: z.string(),
    nombre: z.string(),
    slug: z.string().optional(),
    attributeIds: z.array(AttributeSchema).optional(),
});

export type CategoryParent = z.infer<typeof CategoryParentSchema>;

// ── 3. Categoría (respuesta de la API) ─────────────────────────────────────
// `parent` es el ID en lectura por ID/árbol, y un objeto en listados poblados.

export const CategoryBaseSchema = z.object({
    _id: z.string(),
    nombre: z.string(),
    descripcion: z.string().optional(),
    slug: z.string().optional(),
    parent: z.union([z.string(), CategoryParentSchema]).nullable().optional(),
    image: z.string().optional(),
    isActive: z.boolean().default(true),
    order: z.number().default(0),
    attributeIds: z.array(AttributeSchema).default([]),
    createdAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
    deletedAt: z.coerce.date().nullable().optional(),
});

export type CategoryResponse = z.infer<typeof CategoryBaseSchema>;

export const CategoryListSchema = z.array(CategoryBaseSchema);
export type CategoryListResponse = z.infer<typeof CategoryListSchema>;

// ── 4. Árbol ───────────────────────────────────────────────────────────────

export type CategoryTreeItem = CategoryResponse & {
    children: CategoryTreeItem[];
};

export type CategoryTreeInput = z.input<typeof CategoryBaseSchema> & {
    children: CategoryTreeInput[];
};

export const CategoryTreeSchema: z.ZodType<CategoryTreeItem, z.ZodTypeDef, CategoryTreeInput> = CategoryBaseSchema.extend({
    children: z.lazy(() => CategoryTreeSchema.array()),
});

// ── 5. Mutaciones (DTOs) ───────────────────────────────────────────────────

export const CreateCategoryDTOSchema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(100),
    descripcion: z.string().optional(),
    slug: z.string().optional(),
    parent: z.string().regex(/^[0-9a-fA-F]{24}$/, "ID de categoría padre inválido").nullable().optional(),
    image: z.string().optional().or(z.literal("")),
    isActive: z.boolean().optional().default(true),
    order: z.coerce.number().int().optional().default(0),
    attributeIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, "ID de atributo inválido")).optional().default([]),
});

export type CreateCategoryDTO = z.infer<typeof CreateCategoryDTOSchema>;

export const UpdateCategoryDTOSchema = CreateCategoryDTOSchema.partial();
export type UpdateCategoryDTO = z.infer<typeof UpdateCategoryDTOSchema>;
