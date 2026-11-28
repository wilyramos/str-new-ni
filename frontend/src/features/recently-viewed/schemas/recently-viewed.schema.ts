import { z } from "zod";

export const RECENTLY_VIEWED_MAX = 12;
export const RECENTLY_VIEWED_STORAGE_KEY = "ereni-recently-viewed";
export const RECENTLY_VIEWED_STORAGE_VERSION = 1;

/** Copia mínima de un producto visto. Solo se guarda lo necesario para pintar la tarjeta. */
export const RecentlyViewedSnapshotSchema = z.object({
    slug: z.string().min(1).max(200),
    nombre: z.string().min(1).max(300),
    precio: z.number().nonnegative(),
    precioComparativo: z.number().nonnegative().nullable(),
    imagen: z.string().nullable(),
    // Campos añadidos después: opcionales para no descartar el historial ya guardado.
    id: z.string().optional(),
    marca: z.string().nullable().optional(),
    imagenHover: z.string().nullable().optional(),
    stock: z.number().nonnegative().optional(),
    viewedAt: z.number().int().nonnegative(),
});

export type RecentlyViewedSnapshot = z.infer<typeof RecentlyViewedSnapshotSchema>;

/** Datos actuales de un producto devueltos por el servidor (sin marca de tiempo de visita). */
export const CurrentProductSnapshotSchema = RecentlyViewedSnapshotSchema.omit({ viewedAt: true });
export type CurrentProductSnapshot = z.infer<typeof CurrentProductSnapshotSchema>;

export const RecentlyViewedRequestSchema = z.object({
    slugs: z
        .array(z.string().regex(/^[a-z0-9-]{1,200}$/i))
        .max(RECENTLY_VIEWED_MAX),
});

export const RecentlyViewedResponseSchema = z.object({
    items: z.array(CurrentProductSnapshotSchema),
});
