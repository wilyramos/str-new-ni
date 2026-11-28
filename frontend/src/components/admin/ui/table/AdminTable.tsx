"use client";
// File: frontend/src/components/admin/ui/table/AdminTable.tsx
// Tabla única del panel. Básica por defecto; cada función se activa con una prop:
//  · search / tabs        → barra de búsqueda y pestañas (el filtrado lo hace quien la usa)
//  · selectable + bulk    → selección de filas y acciones en lote
//  · onReorder            → arrastrar filas para reordenarlas
//  · renderExpanded       → fila desplegable con detalle
//  · sortValue en columna → ordenar al pulsar la cabecera
//  · onExport             → exportar las filas visibles

import React, { useId, useMemo, useState } from "react";
import {
    DndContext,
    KeyboardSensor,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronRight, ChevronsUpDown, ChevronUp, GripVertical, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import AdminEmptyState from "@/components/admin/ui/page/AdminEmptyState";

export interface AdminTableColumn<T> {
    /** Clave única de la columna. */
    key: string;
    header: React.ReactNode;
    /** Contenido de la celda para una fila. */
    cell: (row: T) => React.ReactNode;
    align?: "left" | "center" | "right";
    /** Ancho o clases extra para la columna. */
    className?: string;
    /** Oculta la columna por debajo de este breakpoint. */
    hideBelow?: "sm" | "md" | "lg";
    /** Valor por el que se ordena al pulsar la cabecera. Sin esto la columna no es ordenable. */
    sortValue?: (row: T) => string | number;
}

export interface AdminTableTab {
    value: string;
    label: string;
    badge?: number;
}

export type AdminTableExportFormat = "csv" | "excel" | "pdf";

export interface AdminTableProps<T> {
    columns: AdminTableColumn<T>[];
    rows: T[];
    getRowKey: (row: T) => string;
    /** Estado vacío cuando no hay filas. */
    empty?: { title: string; description?: string; icon?: React.ReactNode };
    /** Clases extra por fila (por ejemplo, resaltar inactivas). */
    rowClassName?: (row: T) => string | undefined;
    /** Hace la fila clicable (navegación o acción principal). */
    onRowClick?: (row: T) => void;
    onRowDoubleClick?: (row: T) => void;
    className?: string;
    isLoading?: boolean;

    /** Búsqueda: el texto lo controla quien usa la tabla. */
    search?: { value: string; onChange: (value: string) => void; placeholder?: string };
    /** Pestañas de filtro rápido (Todas / Activas / Inactivas…). */
    tabs?: AdminTableTab[];
    activeTab?: string;
    onTabChange?: (value: string) => void;

    /** Selección de filas con casillas. */
    selectable?: boolean;
    renderBulkActions?: (selectedRows: T[], clearSelection: () => void) => React.ReactNode;

    /** Arrastrar para reordenar. Recibe la lista en su nuevo orden. */
    onReorder?: (rows: T[]) => void;

    /** Filas desplegables con detalle. */
    renderExpanded?: (row: T) => React.ReactNode;

    /** Botones de exportación sobre las filas visibles. */
    onExport?: (format: AdminTableExportFormat, rows: T[]) => void;
}

const HIDE_BELOW: Record<NonNullable<AdminTableColumn<unknown>["hideBelow"]>, string> = {
    sm: "hidden sm:table-cell",
    md: "hidden md:table-cell",
    lg: "hidden lg:table-cell",
};

const ALIGN: Record<NonNullable<AdminTableColumn<unknown>["align"]>, string> = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
};

type SortState = { key: string; dir: "asc" | "desc" } | null;

export default function AdminTable<T>({
    columns,
    rows,
    getRowKey,
    empty,
    rowClassName,
    onRowClick,
    onRowDoubleClick,
    className,
    isLoading = false,
    search,
    tabs,
    activeTab,
    onTabChange,
    selectable = false,
    renderBulkActions,
    onReorder,
    renderExpanded,
    onExport,
}: AdminTableProps<T>) {
    // Orden local tras arrastrar. Solo se reinicia cuando cambia el conjunto de claves, así que
    // quien usa la tabla no necesita memorizar `rows` (una nueva referencia con el mismo contenido no la reinicia).
    const keySignature = rows.map(getRowKey).join("\u0000");
    const [seenKeys, setSeenKeys] = useState(keySignature);
    const [localOrder, setLocalOrder] = useState<string[] | null>(null);
    if (keySignature !== seenKeys) {
        setSeenKeys(keySignature);
        setLocalOrder(null);
    }
    const items = useMemo(() => {
        if (!localOrder) return rows;
        const pos = new Map(localOrder.map((k, i) => [k, i]));
        return [...rows].sort((a, b) => (pos.get(getRowKey(a)) ?? Infinity) - (pos.get(getRowKey(b)) ?? Infinity));
    }, [rows, localOrder, getRowKey]);

    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [expanded, setExpanded] = useState<Set<string>>(new Set());
    const [sort, setSort] = useState<SortState>(null);
    const dndId = useId();

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor),
    );

    // Orden visible: el de arrastre si no hay ordenación por columna.
    const visible = useMemo(() => {
        if (!sort) return items;
        const col = columns.find((c) => c.key === sort.key);
        if (!col?.sortValue) return items;
        const get = col.sortValue;
        const sorted = [...items].sort((a, b) => {
            const va = get(a);
            const vb = get(b);
            if (va === vb) return 0;
            return va > vb ? 1 : -1;
        });
        return sort.dir === "desc" ? sorted.reverse() : sorted;
    }, [items, sort, columns]);

    const reorderable = Boolean(onReorder) && !sort;
    const colCount = columns.length + (selectable ? 1 : 0) + (reorderable ? 1 : 0) + (renderExpanded ? 1 : 0);

    const selectedRows = useMemo(() => items.filter((r) => selected.has(getRowKey(r))), [items, selected, getRowKey]);
    const allVisibleSelected = visible.length > 0 && visible.every((r) => selected.has(getRowKey(r)));
    const someVisibleSelected = visible.some((r) => selected.has(getRowKey(r)));

    const toggleSelectAll = (checked: boolean) => {
        setSelected((prev) => {
            const next = new Set(prev);
            visible.forEach((r) => (checked ? next.add(getRowKey(r)) : next.delete(getRowKey(r))));
            return next;
        });
    };
    const toggleRow = (key: string, checked: boolean) => {
        setSelected((prev) => {
            const next = new Set(prev);
            if (checked) next.add(key);
            else next.delete(key);
            return next;
        });
    };
    const clearSelection = () => setSelected(new Set());

    const toggleExpanded = (key: string) =>
        setExpanded((prev) => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });

    const cycleSort = (col: AdminTableColumn<T>) => {
        setSort((prev) => {
            if (!prev || prev.key !== col.key) return { key: col.key, dir: "asc" };
            if (prev.dir === "asc") return { key: col.key, dir: "desc" };
            return null;
        });
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id || !onReorder) return;
        const from = items.findIndex((r) => getRowKey(r) === String(active.id));
        const to = items.findIndex((r) => getRowKey(r) === String(over.id));
        if (from === -1 || to === -1) return;
        const next = arrayMove(items, from, to);
        setLocalOrder(next.map(getRowKey));
        onReorder(next);
    };

    const hasToolbar = Boolean(search || tabs || onExport || (selectable && renderBulkActions));

    const bodyRows = (
        <>
            {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                    <tr key={`sk-${i}`} className="border-b border-border-primary/60">
                        <td colSpan={colCount} className="px-4 py-3">
                            <div className="h-4 w-full animate-pulse bg-surface-secondary" />
                        </td>
                    </tr>
                ))}

            {!isLoading &&
                visible.map((row) => {
                    const key = getRowKey(row);
                    return (
                        <SortableRow
                            key={key}
                            id={key}
                            enabled={reorderable}
                            rowClassName={cn(
                                "border-b border-border-primary/60 transition-colors last:border-b-0 hover:bg-surface-secondary/60",
                                (onRowClick || onRowDoubleClick) && "cursor-pointer",
                                rowClassName?.(row),
                            )}
                            onClick={onRowClick ? () => onRowClick(row) : undefined}
                            onDoubleClick={onRowDoubleClick ? () => onRowDoubleClick(row) : undefined}
                        >
                            {reorderable && (
                                <DragCell />
                            )}
                            {selectable && (
                                <td className="w-10 px-3 align-middle" onClick={(e) => e.stopPropagation()}>
                                    <Checkbox
                                        aria-label="Seleccionar fila"
                                        checked={selected.has(key)}
                                        onCheckedChange={(v) => toggleRow(key, Boolean(v))}
                                    />
                                </td>
                            )}
                            {renderExpanded && (
                                <td className="w-10 px-2 align-middle" onClick={(e) => e.stopPropagation()}>
                                    <button
                                        type="button"
                                        onClick={() => toggleExpanded(key)}
                                        aria-expanded={expanded.has(key)}
                                        aria-label={expanded.has(key) ? "Ocultar detalle" : "Ver detalle"}
                                        className="flex size-7 items-center justify-center text-text-tertiary hover:text-text-primary"
                                    >
                                        {expanded.has(key) ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                                    </button>
                                </td>
                            )}
                            {columns.map((col) => (
                                <td
                                    key={col.key}
                                    className={cn(
                                        "px-4 py-3 align-middle text-text-secondary",
                                        ALIGN[col.align ?? "left"],
                                        col.hideBelow && HIDE_BELOW[col.hideBelow],
                                        col.className,
                                    )}
                                >
                                    {col.cell(row)}
                                </td>
                            ))}
                        </SortableRow>
                    );
                })}

            {!isLoading && renderExpanded &&
                visible
                    .filter((r) => expanded.has(getRowKey(r)))
                    .map((row) => (
                        <tr key={`exp-${getRowKey(row)}`} className="border-b border-border-primary bg-surface-secondary/40">
                            <td colSpan={colCount} className="px-6 py-4">
                                {renderExpanded(row)}
                            </td>
                        </tr>
                    ))}
        </>
    );

    return (
        <div className={cn("w-full", className)}>
            {hasToolbar && (
                <div className="flex flex-col gap-3 border-b border-border-primary pb-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                        {search && (
                            <div className="relative w-full max-w-xs">
                                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-tertiary" />
                                <Input
                                    type="search"
                                    aria-label={search.placeholder ?? "Buscar"}
                                    placeholder={search.placeholder ?? "Buscar…"}
                                    value={search.value}
                                    onChange={(e) => search.onChange(e.target.value)}
                                    className="h-9 pl-9"
                                />
                            </div>
                        )}
                        {tabs && (
                            <div role="tablist" className="flex flex-wrap gap-1">
                                {tabs.map((tab) => {
                                    const active = tab.value === activeTab;
                                    return (
                                        <button
                                            key={tab.value}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() => onTabChange?.(tab.value)}
                                            className={cn(
                                                "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm transition-colors",
                                                active ? "bg-text-primary text-text-inverse" : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary",
                                            )}
                                        >
                                            {tab.label}
                                            {tab.badge !== undefined && (
                                                <span className={cn("text-xs tabular-nums", active ? "text-text-inverse/80" : "text-text-tertiary")}>{tab.badge}</span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {selectable && renderBulkActions && selectedRows.length > 0 && (
                            <>
                                <span className="text-sm text-text-secondary">{selectedRows.length} seleccionada(s)</span>
                                {renderBulkActions(selectedRows, clearSelection)}
                            </>
                        )}
                        {onExport && (
                            <div className="flex items-center gap-1">
                                {(["csv", "excel", "pdf"] as const).map((f) => (
                                    <Button key={f} type="button" variant="outline" size="sm" onClick={() => onExport(f, visible)}>
                                        {f.toUpperCase()}
                                    </Button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="w-full overflow-x-auto">
                <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <table className="w-full min-w-[640px] border-collapse text-sm">
                        <thead className="bg-surface-secondary">
                            <tr className="border-b border-border-primary">
                                {reorderable && <th className="w-10" aria-hidden="true" />}
                                {selectable && (
                                    <th className="w-10 px-3">
                                        <Checkbox
                                            aria-label="Seleccionar todas"
                                            checked={allVisibleSelected ? true : someVisibleSelected ? "indeterminate" : false}
                                            onCheckedChange={(v) => toggleSelectAll(Boolean(v))}
                                        />
                                    </th>
                                )}
                                {renderExpanded && <th className="w-10" aria-hidden="true" />}
                                {columns.map((col) => {
                                    const sortable = Boolean(col.sortValue);
                                    const active = sort?.key === col.key ? sort.dir : null;
                                    return (
                                        <th
                                            key={col.key}
                                            scope="col"
                                            aria-sort={active === "asc" ? "ascending" : active === "desc" ? "descending" : undefined}
                                            className={cn(
                                                "px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-text-tertiary",
                                                ALIGN[col.align ?? "left"],
                                                col.hideBelow && HIDE_BELOW[col.hideBelow],
                                                col.className,
                                            )}
                                        >
                                            {sortable ? (
                                                <button
                                                    type="button"
                                                    onClick={() => cycleSort(col)}
                                                    className={cn("inline-flex items-center gap-1 hover:text-text-primary", col.align === "right" && "flex-row-reverse")}
                                                >
                                                    {col.header}
                                                    {active === "asc" ? <ChevronUp className="size-3" /> : active === "desc" ? <ChevronDown className="size-3" /> : <ChevronsUpDown className="size-3 opacity-40" />}
                                                </button>
                                            ) : (
                                                col.header
                                            )}
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {reorderable ? (
                                <SortableContext items={visible.map((r) => getRowKey(r))} strategy={verticalListSortingStrategy}>
                                    {bodyRows}
                                </SortableContext>
                            ) : (
                                bodyRows
                            )}
                        </tbody>
                    </table>
                </DndContext>

                {!isLoading && visible.length === 0 && empty && (
                    <div className="border-t border-border-primary">
                        <AdminEmptyState title={empty.title} description={empty.description} icon={empty.icon} />
                    </div>
                )}
            </div>
        </div>
    );
}

/** Fila que se puede arrastrar cuando la tabla es reordenable. */
function SortableRow({
    id,
    enabled,
    rowClassName,
    onClick,
    onDoubleClick,
    children,
}: {
    id: string;
    enabled: boolean;
    rowClassName: string;
    onClick?: () => void;
    onDoubleClick?: () => void;
    children: React.ReactNode;
}) {
    const { setNodeRef, transform, transition, isDragging, attributes, listeners } = useSortable({ id, disabled: !enabled });
    const style: React.CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
        position: "relative",
        zIndex: isDragging ? 10 : undefined,
        background: isDragging ? "var(--color-surface-primary)" : undefined,
    };

    return (
        <tr ref={setNodeRef} style={style} className={rowClassName} onClick={onClick} onDoubleClick={onDoubleClick}>
            <DragHandleContext.Provider value={enabled ? { attributes, listeners } : null}>
                {children}
            </DragHandleContext.Provider>
        </tr>
    );
}

/** Pasa los atributos de arrastre desde la fila hasta la celda del asa. */
type DragHandleProps = Pick<ReturnType<typeof useSortable>, "attributes" | "listeners">;
const DragHandleContext = React.createContext<DragHandleProps | null>(null);

function DragCell() {
    const handle = React.useContext(DragHandleContext);
    return (
        <td className="w-10 px-2 align-middle" onClick={(e) => e.stopPropagation()}>
            <button
                type="button"
                aria-label="Arrastrar para reordenar"
                className="flex size-7 cursor-grab touch-none items-center justify-center text-text-tertiary hover:text-text-primary active:cursor-grabbing"
                {...handle?.attributes}
                {...handle?.listeners}
            >
                <GripVertical className="size-4" />
            </button>
        </td>
    );
}
