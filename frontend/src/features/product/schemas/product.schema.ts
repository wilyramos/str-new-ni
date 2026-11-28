// src/schemas/product.schema.ts
// Contrato único de productos. Refleja el backend v3 (/products/v3).
import { z } from "zod";
import { ApiBrandSchema } from "@/features/brand/schemas/brands";
import { CategoryParentSchema } from "@/features/category/schemas/category.schema";

// ── 1. Sub-esquemas ───────────────────────────────────────────────────────────

export const SpecificationSchema = z.object({
    key: z.string().min(1, "La clave es obligatoria"),
    value: z.string().min(1, "El valor es obligatorio"),
    icon: z.string().nullable().optional(),
    isFeatured: z.boolean().optional().default(false),
});

export type Specification = z.infer<typeof SpecificationSchema>;

// Solo metadatos de presentación. El valor vive en `atributos` y el icono en la definición del atributo.
export const ProductAttributeDetailSchema = z.object({
    isFeatured: z.boolean().optional().default(false),
});

export type ProductAttributeDetail = z.infer<typeof ProductAttributeDetailSchema>;

// Variante en respuestas (siempre con _id)
export const VariantSchema = z.object({
    _id: z.string(),
    variantId: z.string().optional(),
    nombre: z.string().optional(),
    precio: z.number().min(0, "El precio no puede ser negativo").optional(),
    precioComparativo: z.number().min(0).optional(),
    costo: z.number().min(0).optional(),
    stock: z.number().min(0).default(0),
    sku: z.string().optional(),
    barcode: z.string().optional(),
    imagenes: z.array(z.string()).default([]),
    atributos: z.record(z.string()).default({}),
});

// Variante en formularios y DTOs (sin identificadores)
export const VariantInputSchema = VariantSchema.omit({ _id: true, variantId: true });

export type Variant = z.infer<typeof VariantSchema>;

export const DimensionsSchema = z.object({
    length: z.number().min(0).default(0),
    width: z.number().min(0).default(0),
    height: z.number().min(0).default(0),
});

// Las lecturas devuelven categoría, marca y línea pobladas (objetos) o null.
const LineRefSchema = z.object({ _id: z.string().optional(), nombre: z.string(), slug: z.string().optional() });

export const ComplementaryProductSchema = z.object({
    _id: z.string(),
    nombre: z.string(),
    precio: z.number(),
    slug: z.string(),
    imagenes: z.array(z.string()).optional(),
});

// ── 2. Producto (respuesta completa) ──────────────────────────────────────────

export const ProductSchema = z.object({
    _id: z.string(),
    productId: z.string().optional(),
    nombre: z.string().min(1, "El nombre del producto es obligatorio"),
    slug: z.string().min(1, "El slug es obligatorio"),
    descripcion: z.string().optional(),

    precio: z.number().min(0).default(0),
    precioComparativo: z.number().min(0).optional().nullable(),
    costo: z.number().min(0).optional(),

    imagenes: z.array(z.string()).default([]),

    // La ficha (/slug) devuelve la categoría poblada; listados y relacionados solo su id.
    categoria: z.union([CategoryParentSchema, z.string()]).nullable().optional(),
    brand: ApiBrandSchema.nullable().optional(),
    line: LineRefSchema.nullable().optional(),

    stock: z.number().min(0).default(0),
    sku: z.string().optional(),
    barcode: z.string().optional(),

    isActive: z.boolean().default(true),
    esDestacado: z.boolean().optional().default(false),
    esNuevo: z.boolean().optional().default(false),
    isFrontPage: z.boolean().optional().default(false),

    atributos: z.record(z.string()).default({}),
    atributosDetalle: z.record(ProductAttributeDetailSchema).default({}),
    especificaciones: z.array(SpecificationSchema).default([]),

    diasEnvio: z.number().min(0).default(1),
    fechaDisponibilidad: z.coerce.date().optional(),

    variants: z.array(VariantSchema).default([]),
    complementarios: z.union([z.array(z.string()), z.array(ComplementaryProductSchema)]).default([]),
    tags: z.array(z.string()).default([]),

    weight: z.number().min(0).optional(),
    dimensions: DimensionsSchema.optional(),

    metaTitle: z.string().max(60, "Máximo 60 caracteres").optional(),
    metaDescription: z.string().max(160, "Máximo 160 caracteres").optional(),

    rating: z.number().min(0).max(5).default(0),
    numReviews: z.number().min(0).default(0),

    deletedAt: z.coerce.date().nullable().optional(),
    collections: z.array(z.string()).default([]),

    createdAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
});

export type Product = z.infer<typeof ProductSchema>;

/** Categoría poblada del producto, o null si la API solo envió su id. */
export function categoryOf(product: { categoria?: Product["categoria"] } | null | undefined) {
    const c = product?.categoria;
    return c && typeof c === "object" ? c : null;
}

/** Id de la categoría, venga poblada o como id. */
export function categoryIdOf(product: { categoria?: Product["categoria"] } | null | undefined): string | undefined {
    const c = product?.categoria;
    if (!c) return undefined;
    return typeof c === "string" ? c : c._id;
}
// Un producto con la categoría poblada es el mismo contrato: categoria admite el objeto
export type ProductWithCategory = Product;

export const ProductsSchema = z.array(ProductSchema);

// ── 3. Listados ───────────────────────────────────────────────────────────────

export const ProductListItemSchema = ProductSchema.pick({
    _id: true,
    nombre: true,
    precio: true,
    slug: true,
    imagenes: true,
    precioComparativo: true,
    brand: true,
    categoria: true,
});

export type ProductListItem = z.infer<typeof ProductListItemSchema>;

export const ProductListSchema = z.array(ProductListItemSchema);

export const ProductSlugSchema = ProductSchema.pick({ slug: true, updatedAt: true });
export type ProductSlug = z.infer<typeof ProductSlugSchema>;
export const ProductSlugListSchema = z.array(ProductSlugSchema);

// ── 4. Filtros de catálogo ────────────────────────────────────────────────────

export const BrandFilterSchema = z.object({ id: z.string(), nombre: z.string(), slug: z.string() });
export const CategoryFilterSchema = z.object({ id: z.string(), nombre: z.string(), slug: z.string() });
export const AttributeFilterSchema = z.object({ name: z.string(), values: z.array(z.string()) });
export const PriceFilterSchema = z.object({
    min: z.number().nullable().optional(),
    max: z.number().nullable().optional(),
});

export const FiltersSchema = z.object({
    brands: z.array(BrandFilterSchema).optional().default([]),
    categories: z.array(CategoryFilterSchema).optional().default([]),
    atributos: z.array(AttributeFilterSchema).optional().default([]),
    price: z.array(PriceFilterSchema).optional().default([]),
});

// ── 5. Páginas de productos ───────────────────────────────────────────────────

export const ProductsPageSchema = z.object({
    products: z.array(ProductSchema),
    totalPages: z.number(),
    currentPage: z.number(),
    totalProducts: z.number(),
});

export type ProductsPage = z.infer<typeof ProductsPageSchema>;

export const ProductsPageWithFiltersSchema = ProductsPageSchema.extend({
    filters: FiltersSchema.optional(),
});

// ── 6. Búsqueda de personal (admin/POS) ───────────────────────────────────────

export const ProductVariantSearchSchema = z.object({
    _id: z.string().optional(),
    variantId: z.string().optional(),
    nombre: z.string().optional(),
    sku: z.string().optional(),
    barcode: z.string().optional(),
    precio: z.number().optional(),
    costo: z.number().optional(),
    stock: z.number().optional(),
    atributos: z.record(z.string(), z.string()).optional(),
    imagenes: z.array(z.string()).optional(),
});

export const ProductSearchResultSchema = z.object({
    _id: z.string(),
    nombre: z.string(),
    slug: z.string(),
    sku: z.string().optional(),
    barcode: z.string().optional(),
    precio: z.number().optional(),
    precioComparativo: z.number().optional(),
    costo: z.number().optional(), // solo llega al administrador
    stock: z.number().optional(),
    isActive: z.boolean(),
    imagenes: z.array(z.string()).optional(),
    variants: z.array(ProductVariantSearchSchema).optional(),
});

export type ProductSearchResult = z.infer<typeof ProductSearchResultSchema>;

export const AdminProductSearchResponseSchema = z.object({
    success: z.boolean(),
    data: z.array(ProductSearchResultSchema),
});

// ── 7. Formularios (admin) ────────────────────────────────────────────────────

export const ProductDTOBaseSchema = z.object({
    nombre: z.string().min(1, "El nombre es obligatorio"),
    slug: z.string().optional(),
    descripcion: z.string().optional(),
    precio: z.number().min(0, "El precio no puede ser negativo").default(0),
    precioComparativo: z.number().min(0, "El precio comparativo no puede ser negativo").optional(),
    costo: z.number().min(0, "El costo no puede ser negativo").optional(),
    imagenes: z.array(z.string().url("Debe ser una URL válida")).optional(),
    categoria: z.string().min(1, "La categoría es obligatoria"),
    stock: z.number().min(0, "El stock no puede ser negativo").optional(),
    diasEnvio: z.number().min(1, "Los días de envío deben ser un número positivo").optional(),
    sku: z.string().optional(),
    barcode: z.string().optional(),
    isActive: z.boolean().optional().default(true),
    esDestacado: z.boolean().optional().default(false),
    esNuevo: z.boolean().optional().default(false),
    atributos: z.record(z.string()).optional(),
    atributosDetalle: z.record(ProductAttributeDetailSchema).optional(),
    especificaciones: z
        .array(SpecificationSchema)
        .optional()
        .refine((specs) => {
            if (!specs) return true;
            const keys = specs.map((s) => s.key.toLowerCase());
            return new Set(keys).size === keys.length;
        }, { message: "No se permiten claves duplicadas en las especificaciones" }),
    brand: z.string().optional(),
    variants: z.array(VariantInputSchema).optional(),
    isFrontPage: z.boolean().optional().default(false),
    line: z.string().optional(),
    complementarios: z.array(z.string()).optional().default([]),
    tags: z.array(z.string()).optional().default([]),
    weight: z.number().min(0, "El peso no puede ser negativo").optional(),
    dimensions: DimensionsSchema.optional(),
    metaTitle: z.string().max(60, "El metaTitle no puede superar los 60 caracteres").optional(),
    metaDescription: z.string().max(160, "La metaDescription no puede superar los 160 caracteres").optional(),
    collections: z.array(z.string()).optional().default([]),
});
export const UpdateProductDTOSchema = ProductDTOBaseSchema.partial();

// ── 8. Catálogo (filtros y respuesta de /catalog y /collections) ────────────

// File: src/schemas/catalog.ts
// import type { Product } from "./index";

// ==========================================
// 1. SCHEMAS AUXILIARES (Reutilizables)
// ==========================================

// Estructura común para filtros (Marca, Categoría, Línea) que vienen del backend
const FilterItemSchema = z.object({
    id: z.string(),
    nombre: z.string(),
    slug: z.string(),
    count: z.number().optional(),
});

// ==========================================
// 3. FILTROS (SIDEBAR)
// ==========================================

export const CatalogFiltersSchema = z.object({
    brands: z.array(FilterItemSchema).default([]),
    lines: z.array(FilterItemSchema).default([]),
    categories: z.array(FilterItemSchema).default([]),
    atributos: z.array(
        z.object({
            name: z.string(),
            // Tipo del atributo ("size" se muestra como cuadrícula de tallas).
            type: z.enum(["select", "color", "size"]).catch("select").optional(),
            values: z.array(
                z.union([
                    z.object({ value: z.string(), count: z.number() }),
                    z.string() 
                ])
            )
        })
    ).default([]),
    price: z.array(
        z.object({
            min: z.number().nullable().optional(),
            max: z.number().nullable().optional(),
        })
    ).default([]),
});


// ==========================================
// 4. RESPUESTA COMPLETA DE LA API
// ==========================================

export const CatalogResponseSchema = z.object({
    products: z.array(ProductSchema),

    pagination: z.object({
        currentPage: z.number(),
        totalPages: z.number(),
        totalItems: z.number(),
    }),

    filters: CatalogFiltersSchema,

    context: z.object({
        categoryName: z.string().nullable(),
        brandName: z.string().nullable(),
        lineName: z.string().nullable(),
        searchQuery: z.string().nullable(),

        // campos de colección
        collectionName: z.string().optional().nullable(),
        collectionDesc: z.string().optional().nullable(),
        collectionImage: z.string().optional().nullable(),
        collectionColor: z.string().optional().nullable(),
        collectionIcon: z.string().optional().nullable(),

        // nuevos campos
        collectionType: z.string().optional().nullable(),
        collectionBannerImage: z.string().optional().nullable(),
        collectionBadgeLabel: z.string().optional().nullable(),
        collectionBadgeColor: z.string().optional().nullable(),
        collectionStartsAt: z.coerce.date().optional().nullable(),
        collectionEndsAt: z.coerce.date().optional().nullable(),
        collectionSeoTitle: z.string().optional().nullable(),
        collectionSeoDesc: z.string().optional().nullable(),
    }),

    isFallback: z.boolean(),
});

// ==========================================
// 5. TIPOS INFERIDOS (Exports)
// ==========================================

export type CatalogFilters = z.infer<typeof CatalogFiltersSchema>;
export type CatalogResponse = z.infer<typeof CatalogResponseSchema>;
