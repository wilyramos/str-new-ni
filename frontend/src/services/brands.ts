// File: frontend/src/services/brands.ts

import "server-only";
import { cache } from "react";
import { type Brand } from "@/src/schemas/brand.schema";

export const getBrands = cache(async (): Promise<Brand[]> => {
    const res = await fetch(`${process.env.API_URL}/brands`, {
        next: { tags: ["brands-storefront"] },
    });
    if (!res.ok) return [];
    const { data } = await res.json();
    return data ?? [];
});

export const getActiveBrands = cache(async (): Promise<Brand[]> => {
    const res = await fetch(`${process.env.API_URL}/brands/active`, {
        next: { tags: ["brands-storefront"] }, // <-- Tag asignado para el carrusel del home
    });
    if (!res.ok) return [];
    const { data } = await res.json();
    return data ?? [];
});

export const getBrandBySlug = async (slug: string): Promise<Brand | null> => {
    const url = `${process.env.API_URL}/brands/slug/${slug}`;
    const res = await fetch(url, {
        next: { tags: [`brand-slug-${slug}`] },
    });

    if (!res.ok) return null;
    const { data } = await res.json();
    return data ?? null;
};