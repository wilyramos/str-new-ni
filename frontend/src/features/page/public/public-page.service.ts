// File: frontend/src/features/page/public/public-page.service.ts
import "server-only";

import { cache } from "react";
import { z } from "zod";

const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/** Tag de caché de las páginas públicas: las acciones del panel lo revalidan. */
export const PUBLIC_PAGES_TAG = "pages-public";

const PublicPageSchema = z.object({
    title: z.string(),
    slug: z.string(),
    content: z.string(),
    seo: z.object({ metaTitle: z.string().optional(), metaDescription: z.string().optional() }).optional(),
    updatedAt: z.string().optional(),
});

export type PublicPage = z.infer<typeof PublicPageSchema>;

/** Página activa del CMS por slug, o null si no existe (la tienda usa entonces su texto por defecto). */
export const getPublicPage = cache(async (slug: string): Promise<PublicPage | null> => {
    try {
        const res = await fetch(`${API_URL}/pages/v3/slug/${encodeURIComponent(slug)}`, {
            // Sin caducidad por tiempo: se renueva al crear, editar o borrar una página en el panel.
            next: { revalidate: false, tags: [PUBLIC_PAGES_TAG] },
        });
        if (res.status === 404) return null;
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const parsed = z.object({ data: PublicPageSchema }).safeParse(await res.json());
        return parsed.success ? parsed.data.data : null;
    } catch (error) {
        console.error(`No se pudo obtener la página "${slug}":`, error);
        return null;
    }
});
