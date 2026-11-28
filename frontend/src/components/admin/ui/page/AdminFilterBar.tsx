// File: frontend/components/admin/ui/page/AdminFilterBar.tsx
import React from "react";
import { cn } from "@/lib/utils";

interface AdminFilterBarProps {
    children: React.ReactNode;
    /** Acción de limpiar filtros, alineada a la derecha. */
    reset?: React.ReactNode;
    className?: string;
}

/** Contenedor único para filtros: campos en fila, con limpiar al final. */
export default function AdminFilterBar({ children, reset, className }: AdminFilterBarProps) {
    return (
        <div
            className={cn(
                "flex flex-wrap items-end gap-3 rounded-lg border border-border-primary bg-surface-primary p-4",
                className,
            )}
        >
            {children}
            {reset && <div className="ml-auto flex items-center pb-1">{reset}</div>}
        </div>
    );
}
