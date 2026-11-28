import type { Product } from "@/features/product/schemas/product.schema";
import {
    RecentlyViewedSnapshotSchema,
    type CurrentProductSnapshot,
    type RecentlyViewedSnapshot,
} from "../schemas/recently-viewed.schema";

/** Convierte un producto completo en una copia mínima validada, o null si no es válida. */
export function toProductSnapshot(product: Product): CurrentProductSnapshot | null {
    const compare = Number(product.precioComparativo);
    const parsed = RecentlyViewedSnapshotSchema.omit({ viewedAt: true }).safeParse({
        slug: product.slug,
        nombre: product.nombre,
        precio: Number(product.precio) || 0,
        precioComparativo: Number.isFinite(compare) && compare > 0 ? compare : null,
        imagen: product.imagenes?.[0] ?? null,
        id: product._id,
        marca: product.brand && typeof product.brand === "object" ? product.brand.nombre : null,
        imagenHover: product.imagenes?.[1] ?? null,
        stock: Number(product.stock) || 0,
    });
    return parsed.success ? parsed.data : null;
}

export function toRecentlyViewedSnapshot(
    product: Product,
    viewedAt: number = Date.now(),
): RecentlyViewedSnapshot | null {
    const base = toProductSnapshot(product);
    return base ? { ...base, viewedAt } : null;
}
