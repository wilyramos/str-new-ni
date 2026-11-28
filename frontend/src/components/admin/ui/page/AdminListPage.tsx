// File: frontend/components/admin/ui/page/AdminListPage.tsx
import React from "react";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";

interface AdminListPageProps {
    title: string;
    description?: string;
    /** Conteo mostrado junto al título. */
    count?: number;
    /** Acciones principales (botón "Nuevo", etc.). */
    actions?: React.ReactNode;
    /** Bloque de resumen (estadísticas) encima de los filtros. */
    summary?: React.ReactNode;
    /** Barra de búsqueda y filtros. */
    filters?: React.ReactNode;
    /** Tabla o lista de resultados. */
    children: React.ReactNode;
    /** Paginación al pie. */
    pagination?: React.ReactNode;
    breadcrumbItems?: { label: string; href: string }[];
    breadcrumbCurrent?: string;
}

/**
 * Esquema común de todas las páginas de listado del panel:
 * encabezado → filtros → contenido → paginación.
 */
export default function AdminListPage({
    title,
    description,
    count,
    actions,
    summary,
    filters,
    children,
    pagination,
    breadcrumbItems,
    breadcrumbCurrent,
}: AdminListPageProps) {
    return (
        <AdminPageWrapper
            title={title}
            description={description}
            badge={
                count !== undefined ? (
                    <span className="rounded-sm border border-border-primary bg-surface-secondary px-1.5 py-0.5 font-mono text-[10px] font-bold text-text-tertiary">
                        {count}
                    </span>
                ) : undefined
            }
            actions={actions}
            breadcrumbItems={breadcrumbItems}
            breadcrumbCurrent={breadcrumbCurrent}
            showBackButton={false}
        >
            <div className="space-y-4">
                {summary}
                {filters}
                <div className="overflow-hidden rounded-lg border border-border-primary bg-surface-primary">
                    {children}
                </div>
                {pagination && <div>{pagination}</div>}
            </div>
        </AdminPageWrapper>
    );
}
