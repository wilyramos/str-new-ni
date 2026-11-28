// File: frontend/src/features/store-settings/services/store-settings.service.ts
import "server-only";

import { cache } from "react";
import {
    STORE_SETTINGS_FALLBACK,
    StoreSettings,
    StoreSettingsApiResponseSchema,
} from "@/features/store-settings/schemas/store-settings.schema";

const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/** Tag de caché: las acciones del panel lo revalidan al guardar. */
export const STORE_SETTINGS_TAG = "store-settings";

/**
 * Configuración pública de la tienda. Cacheada hasta que el panel guarde cambios y
 * deduplicada por petición. Si la API falla devuelve el respaldo: la tienda nunca se rompe por esto.
 */
export const getStoreSettings = cache(async (): Promise<StoreSettings> => {
    try {
        const res = await fetch(`${API_URL}/settings/v3`, {
            headers: { "Content-Type": "application/json" },
            // Sin caducidad por tiempo: se renueva solo cuando el panel guarda (revalidateTag).
            next: { revalidate: false, tags: [STORE_SETTINGS_TAG] },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const parsed = StoreSettingsApiResponseSchema.safeParse(await res.json());
        if (!parsed.success) {
            console.error("Configuración de tienda con formato inesperado:", parsed.error.format());
            return STORE_SETTINGS_FALLBACK;
        }
        return parsed.data.data;
    } catch (error) {
        console.error("No se pudo obtener la configuración de la tienda:", error);
        return STORE_SETTINGS_FALLBACK;
    }
});
