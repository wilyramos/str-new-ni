// File: frontend/src/modules/page/admin/PageTableList.tsx
"use client";

import { useState } from "react";
import { deletePageAction } from "@/features/page/page/page.actions";
import { ExternalLink, Eye, EyeOff, FileText, Pencil, Trash2 } from "lucide-react";
import { storeUrlForSlug } from "@/features/page/public/store-pages";
import { toast } from "sonner";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminRowActions from "@/components/admin/ui/table/AdminRowActions";
import AdminStatusBadge from "@/components/admin/ui/table/AdminStatusBadge";

interface PageData {
    _id: string;
    title: string;
    slug: string;
    isActive: boolean;
    createdAt: string;
}

interface TableListProps {
    initialPages: PageData[];
}

export default function PageTableList({ initialPages }: TableListProps) {
    const [pages, setPages] = useState<PageData[]>(initialPages);

    const handleDelete = async (id: string) => {
        if (!confirm("¿Eliminar permanentemente esta página institucional?")) return;

        const result = await deletePageAction(id);
        if (result.success) {
            toast.success(result.message);
            setPages((prev) => prev.filter((p) => p._id !== id));
        } else {
            toast.error(result.message);
        }
    };

    const columns: AdminTableColumn<PageData>[] = [
        {
            key: "titulo",
            header: "Título",
            cell: (page) => (
                <div className="flex items-center gap-2 font-semibold text-text-primary">
                    <FileText className="h-4 w-4 shrink-0 text-text-tertiary" />
                    <span className="truncate">{page.title}</span>
                </div>
            ),
        },
        {
            key: "slug",
            header: "URL en la tienda",
            hideBelow: "md",
            cell: (page) => (
                <a
                    href={storeUrlForSlug(page.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-text-tertiary hover:text-text-primary"
                >
                    {storeUrlForSlug(page.slug)}
                    <ExternalLink className="size-3" />
                </a>
            ),
        },
        {
            key: "creada",
            header: "Creada",
            hideBelow: "lg",
            cell: (page) => (
                <span className="text-xs text-text-tertiary">
                    {new Date(page.createdAt).toLocaleDateString("es-PE", { year: "numeric", month: "short", day: "numeric" })}
                </span>
            ),
        },
        {
            key: "estado",
            header: "Estado",
            align: "center",
            cell: (page) =>
                page.isActive ? (
                    <AdminStatusBadge label={<span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" /> Visible</span>} tone="success" />
                ) : (
                    <AdminStatusBadge label={<span className="inline-flex items-center gap-1"><EyeOff className="h-3 w-3" /> Oculta</span>} tone="muted" />
                ),
        },
        {
            key: "acciones",
            header: "Acciones",
            align: "right",
            cell: (page) => (
                <AdminRowActions
                    actions={[
                        { kind: "link", label: "Editar", icon: <Pencil size={16} />, href: `/admin/pages/${page._id}` },
                        { label: "Eliminar", icon: <Trash2 size={16} />, onClick: () => handleDelete(page._id), tone: "danger" },
                    ]}
                />
            ),
        },
    ];

    return (
        <AdminTable
            columns={columns}
            rows={pages}
            getRowKey={(page) => page._id}
            empty={{ title: "No hay páginas institucionales", description: "Crea una página para publicar contenido informativo." }}
        />
    );
}
