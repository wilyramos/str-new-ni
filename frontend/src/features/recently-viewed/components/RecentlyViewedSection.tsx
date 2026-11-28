"use client";
// File: frontend/src/features/recently-viewed/components/RecentlyViewedSection.tsx
// "Vistos recientemente": carrusel con la misma tarjeta que el catálogo. El historial vive en el
// navegador; al mostrarse se refrescan precio, stock e imágenes y se ocultan productos no disponibles.

import { useCallback, useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import SectionHeader from "@/components/home/sections/SectionHeader";
import ProductCard from "@/features/product/components/product/ProductCard";
import type { Product } from "@/features/product/schemas/product.schema";
import {
    CurrentProductSnapshotSchema,
    RecentlyViewedResponseSchema,
    type CurrentProductSnapshot,
    type RecentlyViewedSnapshot,
} from "../schemas/recently-viewed.schema";
import { useRecentlyViewedStore } from "../store/recently-viewed.store";

interface RecentlyViewedSectionProps {
    /** Producto que se está viendo; se excluye de la lista. */
    currentSlug?: string;
}

type RefreshStatus = "idle" | "loading" | "ready" | "error";

/** Datos actuales por slug. Un slug ausente significa que el producto ya no está disponible. */
type FreshMap = Map<string, CurrentProductSnapshot>;

async function fetchCurrentProducts(slugs: string[], signal: AbortSignal): Promise<FreshMap> {
    const res = await fetch("/api/recently-viewed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slugs }),
        signal,
    });
    if (!res.ok) throw new Error(`recently-viewed ${res.status}`);

    const parsed = RecentlyViewedResponseSchema.safeParse(await res.json());
    if (!parsed.success) throw new Error("recently-viewed: respuesta inválida");

    return new Map(parsed.data.items.map((item) => [item.slug, item]));
}

/** Adapta la copia guardada a la forma que espera la tarjeta de producto del catálogo. */
function toCardProduct(item: CurrentProductSnapshot): Product {
    return {
        _id: item.id ?? item.slug,
        slug: item.slug,
        nombre: item.nombre,
        precio: item.precio,
        precioComparativo: item.precioComparativo ?? undefined,
        imagenes: [item.imagen, item.imagenHover].filter((src): src is string => Boolean(src)),
        stock: item.stock ?? 1,
        brand: item.marca ? { _id: "", nombre: item.marca, slug: "" } : null,
        atributos: {},
        variants: [],
        isActive: true,
        rating: 0,
        numReviews: 0,
    } as unknown as Product;
}

export default function RecentlyViewedSection({ currentSlug }: RecentlyViewedSectionProps) {
    const storeHydrated = useRecentlyViewedStore((state) => state.hydrated);
    const entries = useRecentlyViewedStore((state) => state.entries);
    const clear = useRecentlyViewedStore((state) => state.clear);
    const remove = useRecentlyViewedStore((state) => state.remove);

    // El primer render del cliente debe coincidir con el HTML del servidor (sin historial).
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const hydrated = storeHydrated && mounted;

    const [fresh, setFresh] = useState<FreshMap | null>(null);
    const [status, setStatus] = useState<RefreshStatus>("idle");

    const visible = useMemo<RecentlyViewedSnapshot[]>(
        () => entries.filter((entry) => entry.slug !== currentSlug),
        [entries, currentSlug],
    );

    // Clave estable: solo se vuelve a consultar si cambia el conjunto de slugs.
    const slugsKey = visible.map((entry) => entry.slug).join("|");

    useEffect(() => {
        if (!hydrated || visible.length === 0) return;

        const controller = new AbortController();
        setStatus("loading");

        fetchCurrentProducts(visible.map((entry) => entry.slug), controller.signal)
            .then((map) => {
                setFresh(map);
                setStatus("ready");
            })
            .catch((error: unknown) => {
                if (controller.signal.aborted) return;
                console.error("[RecentlyViewed]", error);
                setStatus("error");
            });

        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hydrated, slugsKey]);

    // Con datos frescos: se ocultan los productos no disponibles y se usan los datos actuales.
    // Sin datos frescos (cargando o error): se muestra la copia guardada.
    const items = useMemo(() => {
        if (status !== "ready" || !fresh) return visible;
        return visible.flatMap((entry) => {
            const current = fresh.get(entry.slug);
            if (!current) return [];
            const parsed = CurrentProductSnapshotSchema.safeParse(current);
            return parsed.success ? [{ ...entry, ...parsed.data }] : [];
        });
    }, [visible, fresh, status]);

    const [emblaRef, emblaApi] = useEmblaCarousel({ align: "start", dragFree: true, containScroll: "trimSnaps" });
    const [canPrev, setCanPrev] = useState(false);
    const [canNext, setCanNext] = useState(false);
    const onSelect = useCallback(() => {
        if (!emblaApi) return;
        setCanPrev(emblaApi.canScrollPrev());
        setCanNext(emblaApi.canScrollNext());
    }, [emblaApi]);
    useEffect(() => {
        if (!emblaApi) return;
        onSelect();
        emblaApi.on("select", onSelect);
        emblaApi.on("reInit", onSelect);
        return () => {
            emblaApi.off("select", onSelect);
            emblaApi.off("reInit", onSelect);
        };
    }, [emblaApi, onSelect]);

    if (!hydrated || items.length === 0) return null;

    const arrow =
        "flex size-10 items-center justify-center rounded-full border border-border-primary bg-surface-primary text-text-primary transition-colors hover:border-text-primary disabled:pointer-events-none disabled:opacity-30";

    return (
        <section aria-label="Vistos recientemente" className="w-full">
            <div className="flex items-end justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <SectionHeader title="Vistos recientemente" subtitle={`${items.length} ${items.length === 1 ? "producto" : "productos"}`} />
                </div>
                <div className="mb-6 flex shrink-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={clear}
                        className="text-sm text-text-secondary underline underline-offset-4 transition-colors hover:text-text-primary"
                    >
                        Borrar historial
                    </button>
                    <div className="hidden items-center gap-2 md:flex">
                        <button type="button" onClick={() => emblaApi?.scrollPrev()} disabled={!canPrev} aria-label="Anteriores" className={arrow}>
                            <ChevronLeft className="size-4" />
                        </button>
                        <button type="button" onClick={() => emblaApi?.scrollNext()} disabled={!canNext} aria-label="Siguientes" className={arrow}>
                            <ChevronRight className="size-4" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="overflow-hidden" ref={emblaRef}>
                <ul className="-ml-3 flex touch-pan-y sm:-ml-4">
                    {items.map((item) => (
                        <li key={item.slug} className="min-w-0 shrink-0 grow-0 basis-[46%] pl-3 sm:basis-[31%] sm:pl-4 lg:basis-[22%] xl:basis-[18%]">
                            <ProductCard product={toCardProduct(item)} />
                            <button
                                type="button"
                                onClick={() => remove(item.slug)}
                                className="mt-2 inline-flex items-center gap-1 text-xs text-text-tertiary transition-colors hover:text-text-primary"
                                aria-label={`Quitar ${item.nombre} del historial`}
                            >
                                <X className="size-3" /> Quitar
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
