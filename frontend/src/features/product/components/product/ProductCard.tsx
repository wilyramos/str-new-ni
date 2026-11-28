// File: frontend/components/product/ProductCard.tsx
// Tarjeta de producto estilo boutique: foto 3:4 a sangre, segunda foto al pasar el cursor,
// marca destacada sobre el nombre y precio sobrio.
"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { MdOutlineImageNotSupported } from "react-icons/md";
import ColorCircle from "@/components/shared/ColorCircle";
import type { Product } from "@/features/product/schemas/product.schema";
import { cn } from "@/lib/utils";
import { useFavoriteStore } from "@/store/favoriteStore";

const NEW_DAYS = 30;

function formatPrice(value: number) {
    return `S/ ${value.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
    const searchParams = useSearchParams();
    const { favorites, toggleFavorite } = useFavoriteStore();

    const [images, setImages] = useState<string[]>(product.imagenes ?? []);
    const [isNew, setIsNew] = useState(false);

    const precio = product.precio ?? 0;
    const stock = product.stock ?? 0;
    const isFavorited = favorites.includes(product._id);
    const mainColor = product.atributos?.Color || product.atributos?.color;

    const colors = useMemo(() => {
        const set = new Set<string>();
        if (mainColor) set.add(mainColor);
        product.variants?.forEach((v) => {
            const attrs = v.atributos as Record<string, string> | undefined;
            const c = attrs?.Color || attrs?.color;
            if (c) set.add(c);
        });
        return Array.from(set);
    }, [product, mainColor]);

    // "Nueva temporada": se calcula en el cliente para no desalinear la hidratación.
    useEffect(() => {
        if (!product.createdAt) return;
        const days = (Date.now() - new Date(product.createdAt).getTime()) / 86_400_000;
        setIsNew(days <= NEW_DAYS);
    }, [product.createdAt]);

    // Si el catálogo está filtrado por color, mostrar las fotos de esa variante.
    useEffect(() => {
        const filterColor = searchParams.get("Color") || searchParams.get("color");
        if (!filterColor || filterColor === mainColor) {
            setImages(product.imagenes ?? []);
            return;
        }
        const variant = product.variants?.find((v) => {
            const attrs = v.atributos as Record<string, string>;
            return attrs?.Color === filterColor || attrs?.color === filterColor;
        });
        setImages(variant?.imagenes?.length ? variant.imagenes : (product.imagenes ?? []));
    }, [searchParams, product, mainColor]);

    const discountPct =
        product.precioComparativo && product.precioComparativo > precio
            ? Math.round(((product.precioComparativo - precio) / product.precioComparativo) * 100)
            : 0;

    const handleToggleFavorite = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(product._id);
    };

    const [primary, secondary] = images;

    return (
        <article className="group relative flex h-full flex-col">
            <Link
                href={`/productos/${product.slug}`}
                className="flex h-full flex-col outline-none rounded-lg focus-visible:ring-1 focus-visible:ring-text-primary"
            >
                {/* Imagen */}
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-surface-secondary">
                    {primary ? (
                        <>
                            <Image
                                src={primary}
                                alt={product.nombre}
                                fill
                                priority={priority}
                                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                className={cn(
                                    "object-cover transition-[opacity,transform] duration-500 ease-out",
                                    secondary ? "group-hover:opacity-0" : "group-hover:scale-[1.03]",
                                )}
                            />
                            {secondary && (
                                <Image
                                    src={secondary}
                                    alt=""
                                    fill
                                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                    className="object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
                                />
                            )}
                        </>
                    ) : (
                        <div className="flex h-full w-full items-center justify-center text-text-disabled">
                            <MdOutlineImageNotSupported size={24} />
                        </div>
                    )}

                    {/* Etiquetas */}
                    <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1">
                        {stock <= 0 ? (
                            <span className="rounded-full bg-surface-primary px-2.5 py-0.5 text-[11px] text-text-secondary">Agotado</span>
                        ) : (
                            isNew && <span className="rounded-full bg-surface-primary px-2.5 py-0.5 text-[11px] text-text-primary">Nueva temporada</span>
                        )}
                    </div>
                </div>

                {/* Información */}
                <div className="flex flex-1 flex-col gap-0.5 pt-3">
                    <p className="truncate text-sm font-semibold text-text-primary">
                        {product.brand?.nombre || " "}
                    </p>
                    <h3 className="line-clamp-2 text-[13px] leading-snug text-text-secondary">{product.nombre}</h3>

                    <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-[13px]">
                        {discountPct > 0 ? (
                            <>
                                <span className="text-text-tertiary line-through">{formatPrice(product.precioComparativo!)}</span>
                                <span className="font-medium text-price-sale">{formatPrice(precio)}</span>
                                <span className="text-[11px] text-price-sale">-{discountPct}%</span>
                            </>
                        ) : (
                            <span className="text-text-primary">{formatPrice(precio)}</span>
                        )}
                    </div>

                    {colors.length > 1 && (
                        <div className="mt-2 flex items-center gap-1">
                            {colors.slice(0, 5).map((c) => (
                                <ColorCircle key={c} color={c} size={10} />
                            ))}
                            {colors.length > 5 && <span className="text-[11px] text-text-tertiary">+{colors.length - 5}</span>}
                        </div>
                    )}
                </div>
            </Link>

            {/* Favorito (fuera del enlace para no navegar al pulsarlo) */}
            <button
                type="button"
                onClick={handleToggleFavorite}
                aria-label={isFavorited ? "Quitar de favoritos" : "Añadir a favoritos"}
                aria-pressed={isFavorited}
                className="absolute right-2 top-2 flex size-8 items-center justify-center text-text-primary transition-transform duration-fast hover:scale-110 active:scale-95"
            >
                <Heart size={18} strokeWidth={1.5} className={cn(isFavorited && "fill-text-primary")} />
            </button>
        </article>
    );
}
