"use client";
// File: frontend/src/features/product/components/product/ProductGallery.tsx
// Galería de la ficha: miniaturas uniformes, zoom al pasar el cursor (escritorio) y visor a pantalla
// completa con zoom por clic y navegación entre fotos.

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import NoImagePlaceholder from "@/components/shared/NoImagePlaceholder";
import { cn } from "@/lib/utils";


interface ProductGalleryProps {
    images: string[];
    alt: string;
}

const LIGHTBOX_SCALE = 2.5;

export default function ProductGallery({ images, alt }: ProductGalleryProps) {
    const photos = useMemo(() => Array.from(new Set(images.filter(Boolean))), [images]);
    const [active, setActive] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);

    useEffect(() => {
        if (active >= photos.length) setActive(0);
    }, [photos.length, active]);

    if (photos.length === 0) {
        return (
            <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-surface-secondary">
                <NoImagePlaceholder />
            </div>
        );
    }

    const current = photos[Math.min(active, photos.length - 1)];
    const go = (step: number) => setActive((i) => (i + step + photos.length) % photos.length);

    return (
        <>
            <div className="flex flex-col-reverse gap-3 lg:flex-row lg:items-start lg:gap-4">
                {/* Miniaturas: fila en móvil, columna en escritorio. Todas del mismo tamaño. */}
                {photos.length > 1 && (
                    <ul
                        className="flex gap-2 overflow-x-auto pb-1 scrollbar-none lg:w-[72px] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0"
                        aria-label="Miniaturas"
                    >
                        {photos.map((src, i) => (
                            <li key={src} className="shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setActive(i)}
                                    aria-label={`Ver foto ${i + 1}`}
                                    aria-current={i === active}
                                    className={cn(
                                        "relative block aspect-[3/4] w-16 overflow-hidden rounded-md bg-surface-secondary transition-opacity lg:w-[72px]",
                                        i === active ? "ring-1 ring-text-primary" : "opacity-70 hover:opacity-100",
                                    )}
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element -- imágenes de dominios variables */}
                                    <img src={src} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                <div className="relative min-w-0 flex-1">
                    <MainImage src={current} alt={`${alt} - foto ${active + 1}`} onOpen={() => setLightboxOpen(true)} />


                    {photos.length > 1 && (
                        <>
                            <NavButton side="left" onClick={() => go(-1)} label="Foto anterior" />
                            <NavButton side="right" onClick={() => go(1)} label="Foto siguiente" />
                            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-surface-primary px-2.5 py-1 text-xs tabular-nums text-text-primary lg:hidden">
                                {active + 1} / {photos.length}
                            </span>
                        </>
                    )}
                </div>
            </div>

            <Lightbox
                open={lightboxOpen}
                onOpenChange={setLightboxOpen}
                photos={photos}
                index={active}
                onIndexChange={setActive}
                alt={alt}
            />
        </>
    );
}

/** Foto principal. Sin zoom al pasar el cursor: al hacer clic se abre el visor, que es donde se amplía. */
function MainImage({ src, alt, onOpen }: { src: string; alt: string; onOpen: () => void }) {
    return (
        <button
            type="button"
            onClick={onOpen}
            aria-label={`${alt}. Abrir en pantalla completa`}
            className="group relative block aspect-[3/4] w-full cursor-zoom-in overflow-hidden rounded-lg bg-surface-secondary lg:mx-auto lg:max-w-[560px]"
        >
            {/* eslint-disable-next-line @next/next/no-img-element -- imágenes de dominios variables */}
            <img src={src} alt="" className="absolute inset-0 size-full object-cover" draggable={false} />
            <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-surface-primary px-2.5 py-1 text-xs text-text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <ZoomIn className="size-3.5" /> Ampliar
            </span>
        </button>
    );
}

function NavButton({ side, onClick, label }: { side: "left" | "right"; onClick: () => void; label: string }) {
    const Icon = side === "left" ? ChevronLeft : ChevronRight;
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            className={cn(
                "absolute top-1/2 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface-primary text-text-primary transition-colors hover:bg-surface-secondary lg:flex",
                side === "left" ? "left-3" : "right-3",
            )}
        >
            <Icon className="size-5" />
        </button>
    );
}

/** Visor a pantalla completa: navegación entre fotos y zoom por clic. */
function Lightbox({
    open,
    onOpenChange,
    photos,
    index,
    onIndexChange,
    alt,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    photos: string[];
    index: number;
    onIndexChange: (index: number) => void;
    alt: string;
}) {
    const [zoom, setZoom] = useState(1);
    const [origin, setOrigin] = useState({ x: 50, y: 50 });
    const viewRef = useRef<HTMLDivElement>(null);

    // Al cambiar de foto o cerrar, volver a la vista normal.
    useEffect(() => setZoom(1), [index, open]);

    const go = (step: number) => onIndexChange((index + step + photos.length) % photos.length);

    const toggleZoom = (e: React.MouseEvent<HTMLDivElement>) => {
        if (zoom > 1) {
            setZoom(1);
            return;
        }
        const box = viewRef.current?.getBoundingClientRect();
        if (box) {
            setOrigin({
                x: ((e.clientX - box.left) / box.width) * 100,
                y: ((e.clientY - box.top) / box.height) * 100,
            });
        }
        setZoom(LIGHTBOX_SCALE);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                showCloseButton
                className="z-[1100] flex h-[100dvh] max-h-none w-screen max-w-none flex-col gap-0 rounded-none border-0 bg-surface-primary p-0 sm:max-w-none"
            >
                <DialogTitle className="sr-only">{alt}</DialogTitle>

                <div className="flex items-center justify-between gap-3 border-b border-border-primary py-3 pl-4 pr-14">
                    <span className="text-sm tabular-nums text-text-secondary">
                        {index + 1} / {photos.length}
                    </span>
                    <button
                        type="button"
                        onClick={() => setZoom((z) => (z > 1 ? 1 : LIGHTBOX_SCALE))}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-border-primary px-3 text-sm text-text-primary hover:border-text-primary"
                    >
                        {zoom > 1 ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />}
                        {zoom > 1 ? "Quitar zoom" : "Ampliar"}
                    </button>
                </div>

                <div
                    ref={viewRef}
                    onClick={toggleZoom}
                    className={cn("relative min-h-0 flex-1 overflow-hidden bg-surface-secondary", zoom > 1 ? "cursor-zoom-out" : "cursor-zoom-in")}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element -- imágenes de dominios variables */}
                    <img
                        src={photos[index]}
                        alt={`${alt} - foto ${index + 1}`}
                        draggable={false}
                        className="absolute inset-0 m-auto max-h-full max-w-full object-contain transition-transform duration-300 ease-out"
                        style={{ transform: `scale(${zoom})`, transformOrigin: `${origin.x}% ${origin.y}%` }}
                    />

                    {photos.length > 1 && zoom === 1 && (
                        <>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    go(-1);
                                }}
                                aria-label="Foto anterior"
                                className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface-primary text-text-primary hover:bg-surface-secondary"
                            >
                                <ChevronLeft className="size-5" />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    go(1);
                                }}
                                aria-label="Foto siguiente"
                                className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface-primary text-text-primary hover:bg-surface-secondary"
                            >
                                <ChevronRight className="size-5" />
                            </button>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
