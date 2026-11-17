// File: frontend/src/services/categorys.ts

import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import {
    apiCategorySchema,
    apiCategoryListSchema,
    type CategoryResponse,
    type CategoryListResponse,
} from "@/src/schemas/category.schema";

// Lectura pública de categorías: módulo v3 del backend (respuestas envueltas en { data }).
const BASE = `${process.env.API_URL}/categories/v3`;

async function unwrap(res: Response): Promise<unknown> {
    if (!res.ok) notFound();
    const body = await res.json();
    return body.data;
}

// ─── Por ID ───────────────────────────────────────────────────────────────────

export const getCategory = cache(async (id: string): Promise<CategoryResponse> => {
    const res = await fetch(`${BASE}/${id}`, {
        next: { tags: ["categories", `category-${id}`] },
    });

    return apiCategorySchema.parse(await unwrap(res));
});

// ─── Por slug ─────────────────────────────────────────────────────────────────

export const getCategoryBySlug = cache(async (slug: string): Promise<CategoryResponse> => {
    const res = await fetch(`${BASE}/slug/${slug}`, {
        next: { tags: ["categories", `category-slug-${slug}`] },
    });

    return apiCategorySchema.parse(await unwrap(res));
});

// ─── Todas ────────────────────────────────────────────────────────────────────

export const getCategories = cache(async (): Promise<CategoryListResponse> => {
    const res = await fetch(BASE, {
        next: { tags: ["categories"] },
    });

    return apiCategoryListSchema.parse(await unwrap(res));
});

// ─── Categorías raíz (antes "patterns") ──────────────────────────────────────

export const getRootCategories = cache(async (): Promise<CategoryListResponse> => {
    const res = await fetch(`${BASE}/roots`, {
        next: { tags: ["categories", "root-categories"] },
    });

    return apiCategoryListSchema.parse(await unwrap(res));
});

// ─── Todas las subcategorías pobladas ────────────────────────────────────────

export const getAllSubcategories = cache(async (): Promise<CategoryListResponse> => {
    const res = await fetch(`${BASE}/subcategories`, {
        next: { tags: ["categories", "subcategories"] },
    });

    return apiCategoryListSchema.parse(await unwrap(res));
});

// ─── Subcategorías de una categoría específica ───────────────────────────────

export const getSubcategoriesById = cache(async (id: string): Promise<CategoryListResponse> => {
    const res = await fetch(`${BASE}/${id}/subcategories`, {
        next: { tags: ["categories", `subcategories-${id}`] },
    });

    return apiCategoryListSchema.parse(await unwrap(res));
});
