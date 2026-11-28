"use client";

import { useMemo, useState, useTransition } from "react";
import { Home, Layers, Loader2 } from "lucide-react";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminStatusBadge from "@/components/admin/ui/table/AdminStatusBadge";
import { Collection, CollectionType, HomepageLayoutType } from "@/features/collection/schemas/collection.schema";
import { CollectionActionsMenu } from "@/features/collection/components/admin/collections/CollectionActionsMenu";
import { updateGeneralOrderAction, updateHomepageOrderAction } from "@/features/collection/actions/collection-action";

interface CollectionTableProps {
    initialCollections: Collection[];
}

type ViewMode = "all" | "reorder_general" | "reorder_homepage";

const COLLECTION_TYPE_LABELS: Record<CollectionType, string> = {
    featured: "Destacados (Home)",
    new_arrivals: "Novedades (Home)",
    best_sellers: "Más vendidos (Home)",
    on_sale: "Ofertas (Home)",
    promotion: "Promoción",
    theme: "Temática",
    editorial: "Editorial",
    seasonal: "Temporada",
};

const LAYOUT_TYPE_LABELS: Record<HomepageLayoutType, string> = {
    grid: "Grid",
    carousel: "Cinta",
};

const TABS = [
    { value: "all", label: "Vista lista" },
    { value: "reorder_general", label: "Ordenar catálogo" },
    { value: "reorder_homepage", label: "Ordenar home" },
];

export function CollectionTable({ initialCollections }: CollectionTableProps) {
    const [collections, setCollections] = useState<Collection[]>(initialCollections);
    const [viewMode, setViewMode] = useState<ViewMode>("all");
    const [isPending, startTransition] = useTransition();

    const rows = useMemo(() => {
        if (viewMode === "reorder_homepage") {
            return collections.filter((c) => c.showInHomepage).sort((a, b) => a.homepageOrder - b.homepageOrder);
        }
        if (viewMode === "reorder_general") {
            return [...collections].sort((a, b) => a.order - b.order);
        }
        return collections;
    }, [collections, viewMode]);

    const handleReorder = (next: Collection[]) => {
        const orderedIds = next.map((c) => c._id);
        const position = new Map(orderedIds.map((id, idx) => [id, idx + 1]));

        setCollections((prev) =>
            prev.map((c) => {
                const pos = position.get(c._id);
                if (pos === undefined) return c;
                return viewMode === "reorder_homepage" ? { ...c, homepageOrder: pos } : { ...c, order: pos };
            }),
        );

        startTransition(async () => {
            if (viewMode === "reorder_general") await updateGeneralOrderAction(orderedIds);
            else if (viewMode === "reorder_homepage") await updateHomepageOrderAction(orderedIds);
        });
    };

    const columns: AdminTableColumn<Collection>[] = [
        {
            key: "nombre",
            header: "Nombre",
            cell: (c) => (
                <div className="flex items-center gap-2">
                    {c.color && <span className="size-2 shrink-0 rounded-full border border-border-primary" style={{ backgroundColor: c.color }} />}
                    <div className="flex min-w-0 flex-col">
                        <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-text-primary">{c.name}</span>
                            {c.isSystem && <AdminStatusBadge tone="warning" label="Sistema" />}
                        </div>
                        <PromotionDates col={c} />
                    </div>
                </div>
            ),
        },
        {
            key: "tipo",
            header: "Tipo",
            hideBelow: "md",
            cell: (c) => COLLECTION_TYPE_LABELS[c.type],
        },
        {
            key: "slug",
            header: "Slug",
            hideBelow: "lg",
            cell: (c) => <span className="font-mono text-xs text-text-tertiary">{c.slug}</span>,
        },
        {
            key: "badge",
            header: "Badge",
            hideBelow: "lg",
            cell: (c) => (c.badgeLabel ? <AdminStatusBadge tone="danger" label={c.badgeLabel} /> : <span className="text-text-tertiary">—</span>),
        },
        {
            key: "home",
            header: "Home",
            hideBelow: "md",
            cell: (c) =>
                c.showInHomepage ? (
                    <div className="flex flex-col gap-0.5 text-xs">
                        <span className="flex items-center gap-1 text-status-success-text">
                            <Home className="size-3" /> Posición {c.homepageOrder}
                        </span>
                        <span className="flex items-center gap-1 text-text-tertiary">
                            <Layers className="size-3" /> {LAYOUT_TYPE_LABELS[c.homepageLayout]} ({c.maxHomepageItems})
                        </span>
                    </div>
                ) : (
                    <span className="text-xs text-text-tertiary">No visible</span>
                ),
        },
        {
            key: "orden",
            header: "Orden",
            hideBelow: "lg",
            cell: (c) => <span className="tabular-nums">{c.order}</span>,
        },
        {
            key: "estado",
            header: "Estado",
            cell: (c) => <AdminStatusBadge tone={c.isActive ? "success" : "muted"} label={c.isActive ? "Activo" : "Inactivo"} />,
        },
        {
            key: "acciones",
            header: <span className="block text-right">Acciones</span>,
            align: "right",
            className: "w-[60px]",
            cell: (c) => (
                <div onClick={(e) => e.stopPropagation()}>
                    <CollectionActionsMenu id={c._id} slug={c.slug} isActive={c.isActive} />
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-3">
            {isPending && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-text-tertiary">
                    <Loader2 className="size-3.5 animate-spin text-brand-primary" />
                    Guardando cambios…
                </div>
            )}

            <AdminTable
                columns={columns}
                rows={rows}
                getRowKey={(c) => c._id}
                tabs={TABS}
                activeTab={viewMode}
                onTabChange={(v) => setViewMode(v as ViewMode)}
                onReorder={viewMode === "all" ? undefined : handleReorder}
                empty={{ title: "No hay colecciones", description: "Crea la primera colección para la tienda." }}
            />
        </div>
    );
}

/** Fechas y estado de una promoción programada. */
function PromotionDates({ col }: { col: Collection }) {
    if (col.type !== "promotion" || (!col.startsAt && !col.endsAt)) return null;

    const now = new Date();
    const startsAt = col.startsAt ? new Date(col.startsAt) : null;
    const endsAt = col.endsAt ? new Date(col.endsAt) : null;
    const isLive = startsAt && endsAt && startsAt <= now && endsAt >= now;
    const isExpired = endsAt && endsAt < now;
    const isPending = startsAt && startsAt > now;
    const fmt = (d: Date) => d.toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });

    return (
        <div className="mt-0.5 flex flex-col gap-0.5 text-[11px] text-text-tertiary">
            {startsAt && <span className="font-mono">{fmt(startsAt)} → {endsAt ? fmt(endsAt) : "—"}</span>}
            {isLive && <span className="font-bold text-status-success-text">● En curso</span>}
            {isExpired && <span className="font-bold text-status-error">● Vencida</span>}
            {isPending && <span className="font-bold text-status-warning-text">● Programada</span>}
        </div>
    );
}
