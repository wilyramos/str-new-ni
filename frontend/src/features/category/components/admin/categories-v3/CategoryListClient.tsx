// File: frontend/src/features/category/components/admin/categories-v3/CategoryListClient.tsx
"use client";

import { useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit, Trash2, Copy, CheckCircle2, XCircle, MoreHorizontal, Power } from "lucide-react";
import { toast } from "sonner";

import AdminTable, { type AdminTableColumn, type AdminTableExportFormat } from "@/components/admin/ui/table/AdminTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { diccionarioColores } from "@/utils/constants/colores";
import { useConfirm } from "@/components/admin/ui/modal/useConfirm";

import {
    deleteCategoryAction,
    toggleCategoryStatusAction,
    bulkUpdateCategoryStatusAction,
    bulkDeleteCategoryAction,
    reorderCategoriesAction,
} from "@/features/category/actions/category-v3.actions";
import type { CategoryResponse } from "@/features/category/schemas/category.schema";

type CategoryRow = CategoryResponse & { level: number; pathName: string };

type TabValue = "all" | "active" | "inactive";

interface CategoryListClientProps {
    data: CategoryRow[];
}

export default function CategoryListClient({ data: initialData }: CategoryListClientProps) {
    const router = useRouter();
    const confirm = useConfirm();
    const [activeTab, setActiveTab] = useState<TabValue>("all");
    const [query, setQuery] = useState("");

    const handleCopy = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} copiado al portapapeles`);
    };

    const handleDelete = useCallback(
        async (id: string, nombre: string) => {
            const isConfirmed = await confirm({
                title: "Eliminar Categoría",
                description: (
                    <p>
                        ¿Estás seguro de que deseas eliminar la categoría{" "}
                        <strong className="font-bold text-text-primary">&quot;{nombre}&quot;</strong>? Esta acción no se puede
                        deshacer si no contiene subcategorías activas.
                    </p>
                ),
                confirmLabel: "Eliminar definitivamente",
                variant: "danger",
            });
            if (!isConfirmed) return;

            const result = await deleteCategoryAction(id);
            if (result?.ok) {
                toast.success(result.message || "Categoría eliminada");
                router.refresh();
            } else {
                toast.error(result?.error || "Error al eliminar categoría");
            }
        },
        [confirm, router],
    );

    const handleToggleStatus = useCallback(
        async (id: string) => {
            const result = await toggleCategoryStatusAction(id);
            if (result?.ok) {
                toast.success(result.message || "Estado actualizado");
                router.refresh();
            } else {
                toast.error(result?.error || "Error al cambiar estado");
            }
        },
        [router],
    );

    const columns = useMemo<AdminTableColumn<CategoryRow>[]>(
        () => [
            {
                key: "nombre",
                header: "Categoría",
                sortValue: (r) => r.nombre.toLowerCase(),
                cell: (r) => (
                    <div style={{ paddingLeft: `${r.level * 1.5}rem` }} className="flex items-center gap-2">
                        {r.level > 0 && <span className="select-none font-mono text-text-disabled">└─</span>}
                        <div className="flex min-w-0 flex-col">
                            <Link
                                href={`/admin/categorys/${r._id}`}
                                className="font-semibold text-text-primary transition-colors hover:text-status-info hover:underline"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {r.nombre}
                            </Link>
                            {r.descripcion && <span className="line-clamp-1 text-[11px] text-text-tertiary">{r.descripcion}</span>}
                        </div>
                    </div>
                ),
            },
            {
                key: "slug",
                header: "Slug / URL",
                hideBelow: "md",
                sortValue: (r) => (r.slug ?? "").toLowerCase(),
                cell: (r) => (
                    <div className="group flex items-center gap-1.5">
                        <span className="truncate font-mono text-[12px] text-text-tertiary">{r.slug}</span>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 text-text-tertiary opacity-0 transition-opacity hover:text-text-secondary group-hover:opacity-100"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleCopy(r.slug || "", "Slug");
                            }}
                        >
                            <Copy className="h-3 w-3" />
                        </Button>
                    </div>
                ),
            },
            {
                key: "atributos",
                header: "Atributos",
                hideBelow: "lg",
                cell: (r) => (
                    <Badge variant="outline" className="border-border-primary bg-brand-secondary-light text-[11px] font-normal text-text-tertiary">
                        {r.attributeIds?.length || 0} configurado(s)
                    </Badge>
                ),
            },
            {
                key: "estado",
                header: "Estado",
                sortValue: (r) => (r.isActive ? 1 : 0),
                cell: (r) => (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleToggleStatus(r._id);
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1 border px-2.5 py-0.5 text-[11px] font-bold ${
                            r.isActive
                                ? "border-status-success bg-status-success-light text-status-success-text"
                                : "border-border-primary bg-surface-secondary text-text-tertiary"
                        }`}
                    >
                        {r.isActive ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                        {r.isActive ? "Activo" : "Inactivo"}
                    </button>
                ),
            },
            {
                key: "acciones",
                header: <span className="block text-right">Acciones</span>,
                align: "right",
                cell: (r) => (
                    <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-text-tertiary hover:text-text-primary">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-[170px] border-border-primary bg-surface-primary">
                                <DropdownMenuLabel className="px-2 py-1 text-[10px] font-bold uppercase text-text-tertiary">Opciones</DropdownMenuLabel>
                                <DropdownMenuItem asChild className="cursor-pointer text-xs">
                                    <Link href={`/admin/categorys/${r._id}`}>
                                        <Edit className="mr-2 h-3.5 w-3.5 text-text-tertiary" /> Editar
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem className="cursor-pointer text-xs" onClick={() => handleToggleStatus(r._id)}>
                                    <Power className="mr-2 h-3.5 w-3.5 text-text-tertiary" />
                                    {r.isActive ? "Desactivar" : "Activar"}
                                </DropdownMenuItem>
                                <DropdownMenuItem className="cursor-pointer text-xs" onClick={() => handleCopy(r._id, "ID")}>
                                    <Copy className="mr-2 h-3.5 w-3.5 text-text-tertiary" /> Copiar ID
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="bg-surface-secondary" />
                                <DropdownMenuItem
                                    className="cursor-pointer text-xs text-status-error focus:bg-status-error-light focus:text-status-error"
                                    onClick={() => handleDelete(r._id, r.nombre)}
                                >
                                    <Trash2 className="mr-2 h-3.5 w-3.5 text-status-error" /> Eliminar
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                ),
            },
        ],
        [handleDelete, handleToggleStatus],
    );

    // Filtros: pestaña de estado + texto (nombre, slug o descripción).
    const filteredData = useMemo(() => {
        const q = query.trim().toLowerCase();
        return initialData.filter((d) => {
            if (activeTab === "active" && !d.isActive) return false;
            if (activeTab === "inactive" && d.isActive) return false;
            if (!q) return true;
            return [d.nombre, d.slug, d.descripcion].some((v) => (v ?? "").toLowerCase().includes(q));
        });
    }, [initialData, activeTab, query]);

    const tabs = [
        { value: "all", label: "Todas", badge: initialData.length },
        { value: "active", label: "Activas", badge: initialData.filter((d) => d.isActive).length },
        { value: "inactive", label: "Inactivas", badge: initialData.filter((d) => !d.isActive).length },
    ];

    const handleExport = (format: AdminTableExportFormat, rowsToExport: CategoryRow[]) => {
        if (format !== "csv") {
            toast.info(`Exportación a ${format.toUpperCase()} en preparación.`);
            return;
        }
        const headers = ["ID", "Nombre", "Slug", "Ruta", "Activo"];
        const csvRows = rowsToExport.map((r) => [
            `"${r._id}"`,
            `"${r.nombre}"`,
            `"${r.slug || ""}"`,
            `"${r.pathName}"`,
            `"${r.isActive ? "SI" : "NO"}"`,
        ]);
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...csvRows.map((e) => e.join(","))].join("\n");
        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csvContent));
        link.setAttribute("download", `categorias_${new Date().toISOString().split("T")[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Archivo CSV generado exitosamente");
    };

    const handleReorder = async (newData: CategoryRow[]) => {
        const items = newData.map((cat, idx) => {
            let parentId: string | null = null;
            if (typeof cat.parent === "string" && cat.parent.trim() !== "") {
                parentId = cat.parent.trim();
            } else if (cat.parent && typeof cat.parent === "object" && "_id" in (cat.parent as Record<string, unknown>)) {
                parentId = String((cat.parent as Record<string, unknown>)._id);
            }
            return { id: String(cat._id), order: idx, parent: parentId };
        });

        const res = await reorderCategoriesAction({ items });
        if (res?.ok) {
            toast.success(res.message || "Orden guardado correctamente");
            router.refresh();
        } else {
            toast.error(res?.error || "Error al actualizar el orden");
        }
    };

    const handleBulkStatus = async (selectedRows: CategoryRow[], isActive: boolean, clearSelection: () => void) => {
        const res = await bulkUpdateCategoryStatusAction(selectedRows.map((r) => r._id), isActive);
        if (res?.ok) {
            toast.success(res.message || "Estados actualizados");
            clearSelection();
            router.refresh();
        } else {
            toast.error(res?.error || "Error al actualizar estados");
        }
    };

    const handleBulkDelete = async (selectedRows: CategoryRow[], clearSelection: () => void) => {
        const isConfirmed = await confirm({
            title: "Eliminación Masiva de Categorías",
            description: (
                <p>
                    ¿Estás seguro de que deseas eliminar{" "}
                    <strong className="font-bold text-text-primary">{selectedRows.length}</strong> categoría(s) seleccionada(s)? Esta
                    acción no se puede deshacer.
                </p>
            ),
            confirmLabel: "Eliminar definitivamente",
            variant: "danger",
        });
        if (!isConfirmed) return;

        const res = await bulkDeleteCategoryAction(selectedRows.map((r) => r._id));
        if (res?.ok) {
            toast.success(res.message || "Categorías eliminadas");
            clearSelection();
            router.refresh();
        } else {
            toast.error(res?.error || "Error al eliminar categorías");
        }
    };

    return (
        <AdminTable
            columns={columns}
            rows={filteredData}
            getRowKey={(r) => r._id}
            search={{ value: query, onChange: setQuery, placeholder: "Buscar por categoría, slug o descripción…" }}
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={(v) => setActiveTab(v as TabValue)}
            selectable
            renderBulkActions={(selectedRows, clearSelection) => (
                <>
                    <Button size="sm" className="h-8 border-0 bg-brand-primary text-xs font-semibold text-text-inverse hover:bg-surface-inverse" onClick={() => handleBulkStatus(selectedRows, true, clearSelection)}>
                        Activar
                    </Button>
                    <Button size="sm" className="h-8 border-0 bg-brand-primary text-xs font-semibold text-text-inverse hover:bg-surface-inverse" onClick={() => handleBulkStatus(selectedRows, false, clearSelection)}>
                        Desactivar
                    </Button>
                    <Button variant="destructive" size="sm" className="h-8 text-xs font-semibold" onClick={() => handleBulkDelete(selectedRows, clearSelection)}>
                        Eliminar
                    </Button>
                </>
            )}
            onReorder={handleReorder}
            onExport={handleExport}
            renderExpanded={(row) => <CategoryAttributes row={row} />}
            onRowDoubleClick={(row) => router.push(`/admin/categorys/${row._id}`)}
            empty={{ title: "No hay categorías", description: "Crea la primera categoría para organizar el catálogo." }}
        />
    );
}

/** Detalle desplegable: atributos definidos para la categoría. */
function CategoryAttributes({ row }: { row: CategoryRow }) {
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-border-primary pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">Atributos de {row.nombre}</span>
                <Button asChild variant="outline" size="sm" className="h-7 text-[11px]">
                    <Link href={`/admin/categorys/${row._id}`}>Gestionar atributos</Link>
                </Button>
            </div>

            {row.attributeIds && row.attributeIds.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {row.attributeIds.map((attr, index) => {
                        const isColor = attr.type === "color" || attr.key.includes("color");
                        return (
                            <div key={index} className="space-y-2 border border-border-primary bg-surface-primary p-3 text-xs">
                                <div className="flex items-center justify-between font-semibold text-text-secondary">
                                    <span>{attr.label}</span>
                                    {attr.isVariant && (
                                        <span className="border border-status-info/30 bg-status-info-light px-1 py-0.5 font-mono text-[9px] text-status-info">
                                            Variante
                                        </span>
                                    )}
                                </div>

                                {isColor ? (
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                        {attr.values.map((colorVal, cIdx) => {
                                            const colorClass = diccionarioColores[colorVal.key];
                                            return (
                                                <div key={cIdx} className="flex items-center gap-1 border border-border-primary bg-surface-primary px-1.5 py-0.5 text-[11px]">
                                                    {colorVal.colorHex ? (
                                                        <span className="size-3 shrink-0 rounded-full border border-border-primary" style={{ backgroundColor: colorVal.colorHex }} />
                                                    ) : colorClass ? (
                                                        <span className={`size-3 shrink-0 rounded-full border border-border-primary ${colorClass}`} />
                                                    ) : (
                                                        <span className="size-3 shrink-0 rounded-full border border-dashed border-border-disabled bg-surface-tertiary" />
                                                    )}
                                                    <span className="capitalize">{colorVal.label}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="truncate text-[11px] text-text-tertiary">Valores: {attr.values.map((v) => v.label).join(", ")}</p>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <p className="py-1 text-xs text-text-tertiary">Esta categoría no tiene atributos asignados.</p>
            )}
        </div>
    );
}
