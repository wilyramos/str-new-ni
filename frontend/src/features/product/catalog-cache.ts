// File: frontend/src/features/product/catalog-cache.ts
// Caché de los listados públicos de productos (catálogo, ofertas, destacados).
import "server-only";

import { revalidateTag } from "next/cache";

/** Etiqueta común de los listados de productos de la tienda. */
export const CATALOG_TAG = "catalog";

/**
 * Margen máximo, en segundos. Los cambios hechos en el panel se ven al instante (revalidateCatalog);
 * este margen solo cubre lo que cambia fuera del panel, como el stock que baja con cada venta.
 */
export const CATALOG_MAX_AGE = 300;

/** Opciones de fetch para los listados públicos. */
export const catalogFetchOptions: Pick<RequestInit, "next"> = { next: { revalidate: CATALOG_MAX_AGE, tags: [CATALOG_TAG] } };

/** Llamar tras cualquier cambio del panel que afecte a lo que muestra el catálogo. */
export function revalidateCatalog() {
    revalidateTag(CATALOG_TAG);
}
