// File: frontend/src/services/collection-service.ts

import {
    collectionsArraySchema,
    collectionDetailResponseSchema,
    collectionSchema,
    promotionsArraySchema,
    homepageSectionsResponseSchema,
    Collection,
    CollectionDetailResponse,
    HomepageSection,
    CreateCollectionPayload,
    UpdateCollectionPayload,
    CollectionType,
    type CollectionProduct,
} from "@/features/collection/schemas/collection.schema";
import { verifySession } from "@/auth/dal";

const API_URL = process.env.API_URL || "http://localhost:4000/api";

/** El backend responde { success, message, data }: devuelve solo `data`. */
async function unwrap(res: Response): Promise<unknown> {
    const json = await res.json();
    return json?.data;
}

async function authHeaders(includeContentType = true): Promise<HeadersInit> {
    const session = await verifySession();
    const headers: Record<string, string> = {
        Authorization: `Bearer ${session.token}`,
    };
    if (includeContentType) headers["Content-Type"] = "application/json";
    return headers;
}

export const collectionService = {

    // ─── ADMIN ────────────────────────────────────────────────────────────────
    async getAll(filters: { active?: boolean; type?: CollectionType; homepage?: boolean } = {}): Promise<Collection[]> {
        const params = new URLSearchParams();
        if (filters.active !== undefined) params.set("active", String(filters.active));
        if (filters.homepage !== undefined) params.set("homepage", String(filters.homepage));
        if (filters.type) params.set("type", filters.type);

        const res = await fetch(
            `${API_URL}/collections/v3${params.size ? `?${params}` : ""}`,
            { headers: await authHeaders(false), cache: "no-store" }
        );
        if (!res.ok) throw new Error("Error al obtener las colecciones");
        return collectionsArraySchema.parse(await unwrap(res));
    },

    async getById(id: string): Promise<Collection> {
        const res = await fetch(`${API_URL}/collections/v3/${id}`, {
            headers: await authHeaders(false),
            cache: "no-store",
        });
        if (!res.ok) throw new Error("Error al obtener la colección");
        return collectionSchema.parse(await unwrap(res));
    },

    async create(payload: CreateCollectionPayload): Promise<Collection> {
        const res = await fetch(`${API_URL}/collections/v3`, {
            method: "POST",
            headers: await authHeaders(),
            body: JSON.stringify(payload),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || "Error al crear la colección");
        }
        return collectionSchema.parse(await unwrap(res));
    },

    async update(id: string, payload: UpdateCollectionPayload): Promise<Collection> {
        const res = await fetch(`${API_URL}/collections/v3/${id}`, {
            method: "PUT",
            headers: await authHeaders(),
            body: JSON.stringify(payload),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || "Error al actualizar la colección");
        }
        return collectionSchema.parse(await unwrap(res));
    },

    async delete(id: string): Promise<Collection> {
        const res = await fetch(`${API_URL}/collections/v3/${id}`, {
            method: "DELETE",
            headers: await authHeaders(false),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || "Error al eliminar la colección");
        }
        return collectionSchema.parse(await unwrap(res));
    },

    // ─── PRODUCTOS ────────────────────────────────────────────────────────────

    async addProducts(id: string, productIds: string[]): Promise<void> {
        const res = await fetch(`${API_URL}/collections/v3/${id}/products`, {
            method: "POST",
            headers: await authHeaders(),
            body: JSON.stringify({ productIds }),
        });
        if (!res.ok) throw new Error("Error al agregar productos a la colección");
    },

    async removeProduct(id: string, productId: string): Promise<void> {
        const res = await fetch(`${API_URL}/collections/v3/${id}/products/${productId}`, {
            method: "DELETE",
            headers: await authHeaders(false),
        });
        if (!res.ok) throw new Error("Error al remover el producto de la colección");
    },

    async getProductsPaginated(
        id: string,
        page = 1,
        limit = 20
    ): Promise<{
        products: CollectionProduct[];
        pagination: { total: number; page: number; limit: number; pages: number };
    }> {
        const res = await fetch(
            `${API_URL}/collections/v3/${id}/products/list?page=${page}&limit=${limit}`,
            { headers: await authHeaders(false), cache: "no-store" }
        );
        if (!res.ok) throw new Error("Error al obtener los productos de la colección");
        return (await unwrap(res)) as {
            products: CollectionProduct[];
            pagination: { total: number; page: number; limit: number; pages: number };
        };
    },

    // ─── PÚBLICO ──────────────────────────────────────────────────────────────

    async getBySlug(slug: string, page = 1, limit = 20): Promise<CollectionDetailResponse> {
        const res = await fetch(
            `${API_URL}/collections/v3/public/${slug}?page=${page}&limit=${limit}`,
            { next: { tags: [`collection-${slug}`] } }
        );
        if (!res.ok) throw new Error("Colección no encontrada");
        return collectionDetailResponseSchema.parse(await unwrap(res));
    },

    async getActivePromotions(): Promise<Collection[]> {
        const res = await fetch(
            `${API_URL}/collections/v3/public/promotions`,
            { next: { tags: ["promotions-active"] } }
        );
        if (!res.ok) throw new Error("Error al obtener las promociones activas");
        return promotionsArraySchema.parse(await unwrap(res));
    },

    async getHomepageSections(): Promise<HomepageSection[]> {
        const res = await fetch(
            `${API_URL}/collections/v3/public/homepage`,
            { next: { tags: ["homepage-sections"] } }
        );
        if (!res.ok) throw new Error("Error al obtener las secciones del homepage");
        return homepageSectionsResponseSchema.parse(await unwrap(res));
    },

    async updateGeneralOrder(orderedIds: string[]): Promise<void> {
        const res = await fetch(`${API_URL}/collections/v3/reorder/general`, {
            method: "PUT",
            headers: await authHeaders(),
            body: JSON.stringify({ orderedIds }),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || "Error al actualizar el orden general");
        }
    },

    async updateHomepageOrder(orderedIds: string[]): Promise<void> {
        const res = await fetch(`${API_URL}/collections/v3/reorder/homepage`, {
            method: "PUT",
            headers: await authHeaders(),
            body: JSON.stringify({ orderedIds }),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || "Error al actualizar el orden del home");
        }
    },
};

// ─── HELPERS PARA SERVER COMPONENTS PÚBLICOS ─────────────────────────────────

export async function getActiveCollections(): Promise<Collection[]> {
    try {
        const res = await fetch(
            `${API_URL}/collections/v3/public/active`,
            { 
                next: { 
                    tags: ["collections-list"] 
                } 
            }
        );
        if (!res.ok) return [];
        return collectionsArraySchema.parse(await unwrap(res));
    } catch (error) {
        console.error("Error fetching active collections:", error);
        return [];
    }
}

export async function getActivePromotions(): Promise<Collection[]> {
    try {
        return await collectionService.getActivePromotions();
    } catch (error) {
        console.error("Error fetching active promotions:", error);
        return [];
    }
}

export async function getHomepageSections(): Promise<HomepageSection[]> {
    try {
        return await collectionService.getHomepageSections();
    } catch (error) {
        console.error("Error fetching homepage sections:", error);
        return [];
    }
}

