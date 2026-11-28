"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Edit2, FileText, MoreVertical, Trash2, Video } from "lucide-react";
import { FaImage } from "react-icons/fa";
import { SectionResponse, SECTION_TYPE_LABELS } from "@/features/section/schemas/section.schema";
import { reorderSectionsAction, deleteSectionAction } from "@/features/section/actions/section-action";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminStatusBadge from "@/components/admin/ui/table/AdminStatusBadge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TableListProps {
    initialSections: SectionResponse[];
}

export default function SectionTableList({ initialSections }: TableListProps) {
    const [sections, setSections] = useState<SectionResponse[]>(initialSections);
    const [isMutating, setIsMutating] = useState(false);

    useEffect(() => setSections(initialSections), [initialSections]);

    const handleReorder = async (next: SectionResponse[]) => {
        const previous = sections;
        setSections(next);

        setIsMutating(true);
        const result = await reorderSectionsAction(next.map((s, index) => ({ id: s._id, order: index + 1 })));
        setIsMutating(false);

        if (result.ok) {
            toast.success("Orden guardado");
        } else {
            toast.error(result.error || "Error al actualizar las posiciones");
            setSections(previous);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("¿Eliminar esta sección de forma permanente?")) return;

        setIsMutating(true);
        const result = await deleteSectionAction(id);
        setIsMutating(false);

        if (result.ok) {
            toast.success("Sección eliminada");
            setSections((prev) => prev.filter((s) => s._id !== id));
        } else {
            toast.error(result.error || "No se pudo eliminar la sección");
        }
    };

    const columns: AdminTableColumn<SectionResponse>[] = [
        {
            key: "titulo",
            header: "Título interno",
            cell: (s) => <span className="font-semibold text-text-primary">{s.title}</span>,
        },
        {
            key: "slug",
            header: "Slug",
            hideBelow: "md",
            cell: (s) => <span className="font-mono text-xs text-text-tertiary">{s.slug}</span>,
        },
        {
            key: "tipo",
            header: "Tipo",
            hideBelow: "sm",
            cell: (s) => <span className="text-sm">{SECTION_TYPE_LABELS[s.type]}</span>,
        },
        {
            key: "contenido",
            header: "Contenido",
            hideBelow: "lg",
            cell: (s) => <ContentSummary section={s} />,
        },
        {
            key: "estado",
            header: "Estado",
            cell: (s) =>
                s.isActive ? (
                    <AdminStatusBadge tone="success" label="Activa" />
                ) : (
                    <AdminStatusBadge tone="muted" label="Inactiva" />
                ),
        },
        {
            key: "acciones",
            header: <span className="block text-right">Acciones</span>,
            align: "right",
            className: "w-12",
            cell: (s) => (
                <div onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            disabled={isMutating}
                            aria-label="Opciones"
                            className="rounded-lg p-1.5 text-text-tertiary outline-none transition-colors hover:bg-surface-secondary hover:text-text-primary focus-visible:ring-2 focus-visible:ring-brand-accent disabled:opacity-40"
                        >
                            <MoreVertical className="size-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44 border-border-primary bg-surface-primary text-text-primary">
                            <DropdownMenuLabel className="text-xs font-bold uppercase tracking-wide text-text-tertiary">Opciones</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild className="cursor-pointer text-sm">
                                <Link href={`/admin/sections/${s._id}/edit`} className="flex w-full items-center gap-2.5">
                                    <Edit2 className="size-3.5 text-text-tertiary" />
                                    Editar sección
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                disabled={isMutating}
                                onClick={() => handleDelete(s._id)}
                                className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-status-error focus:bg-status-error/10 focus:text-status-error"
                            >
                                <Trash2 className="size-3.5" />
                                Eliminar sección
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            ),
        },
    ];

    return (
        <AdminTable
            columns={columns}
            rows={sections}
            getRowKey={(s) => s._id}
            onReorder={handleReorder}
            empty={{ title: "Sin secciones", description: "Crea la primera sección de la página de inicio." }}
        />
    );
}

/** Resumen del contenido: número de bloques, imágenes y vídeos, o "HTML" para textos enriquecidos. */
function ContentSummary({ section }: { section: SectionResponse }) {
    if (section.type === "rich_text") {
        return (
            <span className="flex items-center gap-1.5 text-xs text-text-tertiary">
                <FileText className="size-3.5" /> HTML / texto
            </span>
        );
    }

    const blocks = section.blocks ?? [];
    const videos = blocks.filter((b) => b.videoUrl?.trim()).length;
    const images = blocks.filter((b) => !b.videoUrl?.trim() && b.imageUrl?.trim()).length;

    return (
        <div className="flex flex-col gap-0.5 text-xs">
            <span className="text-text-primary">
                {blocks.length} {blocks.length === 1 ? "bloque" : "bloques"}
            </span>
            {(images > 0 || videos > 0) && (
                <span className="flex items-center gap-2 text-[11px] text-text-tertiary">
                    {images > 0 && (
                        <span className="flex items-center gap-0.5">
                            <FaImage className="size-3" /> {images}
                        </span>
                    )}
                    {videos > 0 && (
                        <span className="flex items-center gap-0.5">
                            <Video className="size-3" /> {videos}
                        </span>
                    )}
                </span>
            )}
        </div>
    );
}
