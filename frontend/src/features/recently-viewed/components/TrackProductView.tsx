"use client";

import { useEffect } from "react";
import type { Product } from "@/features/product/schemas/product.schema";
import { toRecentlyViewedSnapshot } from "../lib/snapshot";
import { useRecentlyViewedStore } from "../store/recently-viewed.store";

/** Registra la visita a un producto. Espera a que el historial guardado se haya cargado. */
export default function TrackProductView({ product }: { product: Product }) {
    const hydrated = useRecentlyViewedStore((state) => state.hydrated);
    const track = useRecentlyViewedStore((state) => state.track);

    useEffect(() => {
        // Este efecto solo corre en el cliente, después del primer render.
        if (!hydrated) return;
        const snapshot = toRecentlyViewedSnapshot(product);
        if (snapshot) track(snapshot);
        // Solo al cambiar de producto; no re-registrar por cambios de precio o stock.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hydrated, product.slug]);

    return null;
}
