"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { Calendar, Edit2, ExternalLink, Eye, EyeOff, Trash2 } from "lucide-react";
import { TAdvertisement, AD_LAYOUT_LABELS } from "@/features/advertisement/schemas/advertisement.schema";
import { toggleAdStatusAction, deleteAdvertisementAction } from "@/features/advertisement/actions/advertisement-actions";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminRowActions from "@/components/admin/ui/table/AdminRowActions";
import AdminStatusBadge from "@/components/admin/ui/table/AdminStatusBadge";
import { cn } from "@/lib/utils";

interface AdvertisementTableListProps {
    initialAds: TAdvertisement[];
}

export default function AdvertisementTableList({ initialAds }: AdvertisementTableListProps) {
    const [ads, setAds] = useState<TAdvertisement[]>(initialAds);
    const [isPending, startTransition] = useTransition();
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    // Sincroniza cuando el padre revalida y entrega nuevos datos (sin pisar una transición en curso)
    if (ads !== initialAds && !isPending) {
        setAds(initialAds);
    }

    const handleToggleActive = (id: string, currentStatus: boolean) => {
        setErrorMsg(null);
        setAds((prev) => prev.map((ad) => (ad._id === id ? { ...ad, isActive: !currentStatus } : ad)));

        startTransition(async () => {
            const res = await toggleAdStatusAction(id, currentStatus);
            if (!res.ok) {
                setAds((prev) => prev.map((ad) => (ad._id === id ? { ...ad, isActive: currentStatus } : ad)));
                setErrorMsg(res.error || "No se pudo cambiar el estado del anuncio.");
            }
        });
    };

    const handleDeleteAd = (id: string) => {
        setErrorMsg(null);
        if (!confirm("¿Eliminar permanentemente esta campaña publicitaria?")) return;

        startTransition(async () => {
            const res = await deleteAdvertisementAction(id);
            if (res.ok) {
                setAds((prev) => prev.filter((ad) => ad._id !== id));
            } else {
                setErrorMsg(res.error || "Error al procesar la eliminación.");
            }
        });
    };

    const columns: AdminTableColumn<TAdvertisement>[] = [
        {
            key: "detalle",
            header: "Campaña",
            cell: (ad) => (
                <div className="min-w-0 space-y-0.5">
                    <p className="line-clamp-1 font-semibold text-text-primary">{ad.title}</p>
                    {ad.subtitle && <p className="line-clamp-1 text-xs text-text-tertiary">{ad.subtitle}</p>}
                    {ad.linkTo && (
                        <span className="inline-flex items-center gap-1 break-all font-mono text-[10px] text-text-tertiary">
                            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                            {ad.linkTo}
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: "miniatura",
            header: "Imagen",
            hideBelow: "md",
            cell: (ad) =>
                ad.imageUrl ? (
                    <div className="relative h-10 w-16 overflow-hidden rounded border border-border-primary bg-surface-secondary">
                        <Image src={ad.imageUrl} alt={ad.title} fill className="object-cover" unoptimized />
                    </div>
                ) : (
                    <span className="font-mono text-[10px] italic text-text-tertiary">Sin imagen</span>
                ),
        },
        {
            key: "formato",
            header: "Formato",
            hideBelow: "lg",
            cell: (ad) => <AdminStatusBadge label={AD_LAYOUT_LABELS[ad.layout]} tone={ad.layout === "modal_popup" ? "info" : "muted"} />,
        },
        {
            key: "vigencia",
            header: "Vigencia",
            hideBelow: "lg",
            cell: (ad) =>
                ad.startDate || ad.endDate ? (
                    <div className="flex flex-col font-mono text-[11px] text-text-tertiary">
                        {ad.startDate && <span>Inicia {new Date(ad.startDate).toLocaleDateString("es-PE")}</span>}
                        {ad.endDate && <span>Vence {new Date(ad.endDate).toLocaleDateString("es-PE")}</span>}
                    </div>
                ) : (
                    <span className="flex items-center gap-1 text-xs font-medium text-status-success-text">
                        <Calendar className="h-3 w-3" /> Siempre vigente
                    </span>
                ),
        },
        {
            key: "estado",
            header: "Publicación",
            align: "center",
            cell: (ad) => (
                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggleActive(ad._id, ad.isActive)}
                    aria-label={ad.isActive ? "Desactivar en la tienda" : "Activar en la tienda"}
                    title={ad.isActive ? "Desactivar en la tienda" : "Activar en la tienda"}
                    className={cn(
                        "mx-auto flex h-8 w-8 items-center justify-center rounded-md border transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                        ad.isActive
                            ? "border-status-success/30 bg-status-success/10 text-status-success-text hover:bg-status-success/20"
                            : "border-border-primary bg-surface-secondary text-text-tertiary hover:bg-surface-tertiary",
                    )}
                >
                    {ad.isActive ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
            ),
        },
        {
            key: "acciones",
            header: "Acciones",
            align: "right",
            cell: (ad) => (
                <AdminRowActions
                    actions={[
                        { kind: "link", label: `Editar ${ad.title}`, icon: <Edit2 size={16} />, href: `/admin/advertisements/${ad._id}` },
                        {
                            label: `Eliminar ${ad.title}`,
                            icon: <Trash2 size={16} />,
                            onClick: () => handleDeleteAd(ad._id),
                            tone: "danger",
                            disabled: isPending,
                        },
                    ]}
                />
            ),
        },
    ];

    return (
        <div className="w-full space-y-3">
            {errorMsg && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-status-error/30 bg-status-error/10 px-4 py-2.5 text-xs font-medium text-status-error">
                    <span>{errorMsg}</span>
                    <button type="button" onClick={() => setErrorMsg(null)} className="shrink-0 text-status-error/70 hover:text-status-error">
                        ✕
                    </button>
                </div>
            )}

            <AdminTable
                columns={columns}
                rows={ads}
                getRowKey={(ad) => ad._id}
                empty={{ title: "No hay campañas", description: "Crea una campaña para mostrarla en la tienda." }}
            />
        </div>
    );
}
