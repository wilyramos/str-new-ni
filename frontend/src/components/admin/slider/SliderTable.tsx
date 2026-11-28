"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Layers, Pencil, ToggleLeft, ToggleRight } from "lucide-react";
import { reorderSliderBannersAction, toggleSliderBannerAction } from "@/features/slider/actions/slider-actions";
import type { SliderBanner } from "@/features/slider/schemas/slider.schema";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminStatusBadge from "@/components/admin/ui/table/AdminStatusBadge";
import Alert from "@/components/ui/alert";
import DeleteSliderButton from "./DeleteSliderButton";
import { Button } from "@/components/ui/button";

interface SliderTableProps {
    banners: SliderBanner[];
}

export default function SliderTable({ banners }: SliderTableProps) {
    const [items, setItems] = useState<SliderBanner[]>(banners);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    useEffect(() => setItems(banners), [banners]);

    const handleReorder = (next: SliderBanner[]) => {
        const previous = items;
        setErrorMsg(null);
        setItems(next);

        startTransition(async () => {
            const result = await reorderSliderBannersAction(next.map((b, i) => ({ id: b._id, order: i })));
            if (!result.success) {
                setErrorMsg(result.message);
                setItems(previous);
            }
        });
    };

    const columns: AdminTableColumn<SliderBanner>[] = [
        {
            key: "banner",
            header: "Banner",
            cell: (b) => (
                <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-9 w-14 shrink-0 overflow-hidden rounded-md border border-border-primary bg-surface-secondary">
                        {b.media?.imageUrl ? (
                            <Image src={b.media.imageUrl} alt={b.title || "Banner"} fill className="object-cover" sizes="56px" unoptimized />
                        ) : (
                            <div className="flex size-full items-center justify-center">
                                <Layers className="size-3.5 text-text-tertiary" />
                            </div>
                        )}
                    </div>
                    <p className="truncate text-sm font-medium text-text-primary">
                        {b.title || <span className="italic text-text-tertiary">Sin título</span>}
                    </p>
                </div>
            ),
        },
        {
            key: "orden",
            header: "Orden",
            hideBelow: "sm",
            cell: (b) => <span className="tabular-nums text-text-tertiary">#{b.order}</span>,
        },
        {
            key: "estado",
            header: "Estado",
            cell: (b) => <BannerStatus banner={b} onError={setErrorMsg} />,
        },
        {
            key: "acciones",
            header: <span className="block text-right">Acciones</span>,
            align: "right",
            cell: (b) => (
                <div className="flex items-center justify-end gap-0.5" onClick={(e) => e.stopPropagation()}>
                    <IconLink href={`/admin/slider/${b._id}/preview`} label="Vista previa">
                        <Eye className="size-3.5" />
                    </IconLink>
                    <IconLink href={`/admin/slider/${b._id}`} label="Editar">
                        <Pencil className="size-3.5" />
                    </IconLink>
                    <DeleteSliderButton bannerId={b._id} bannerName={b.title ?? "Banner sin título"} />
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-3">
            {errorMsg && (
                <Alert variant="error" mode="banner" onDismiss={() => setErrorMsg(null)}>
                    {errorMsg}
                </Alert>
            )}
            {isPending && (
                <Alert variant="info" mode="banner">
                    Guardando nuevo orden…
                </Alert>
            )}

            <AdminTable
                columns={columns}
                rows={items}
                getRowKey={(b) => b._id}
                onReorder={handleReorder}
                empty={{
                    title: banners.length > 0 ? "Sin resultados" : "Aún no hay banners",
                    description: banners.length > 0 ? "Prueba con otros filtros." : "Crea el primer banner para la portada.",
                }}
            />
        </div>
    );
}

/** Estado con conmutador: cambia al instante y revierte si el servidor falla. */
function BannerStatus({ banner, onError }: { banner: SliderBanner; onError: (msg: string) => void }) {
    const [isPending, startTransition] = useTransition();
    const [optimisticActive, setOptimistic] = useOptimistic(banner.isActive);

    const toggle = () => {
        startTransition(async () => {
            setOptimistic(!optimisticActive);
            const result = await toggleSliderBannerAction(banner._id);
            if (!result.success) onError(result.message);
        });
    };

    return (
        <div className="flex items-center gap-2">
            <AdminStatusBadge tone={optimisticActive ? "success" : "muted"} label={optimisticActive ? "Activo" : "Inactivo"} />
            <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={(e) => {
                    e.stopPropagation();
                    toggle();
                }}
                disabled={isPending}
                aria-label={optimisticActive ? "Desactivar" : "Activar"}
                className="size-7 text-text-tertiary hover:text-text-primary"
            >
                {optimisticActive ? <ToggleRight className="size-4 text-status-success" /> : <ToggleLeft className="size-4" />}
            </Button>
        </div>
    );
}

function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
    return (
        <Link
            href={href}
            aria-label={label}
            title={label}
            onClick={(e) => e.stopPropagation()}
            className="flex size-7 items-center justify-center rounded-lg text-text-tertiary transition-colors hover:bg-surface-secondary hover:text-text-primary"
        >
            {children}
        </Link>
    );
}
