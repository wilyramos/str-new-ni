//File: frontend/components/admin/layout/admin-card.tsx

import React from "react";
import { cn } from "@/lib/utils";

interface AdminCardProps {
    title?: React.ReactNode;
    description?: React.ReactNode;
    /** Acción alineada a la derecha del encabezado (botón, enlace). */
    action?: React.ReactNode;
    /** Error a nivel de tarjeta, por ejemplo en listas de campos. */
    error?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    className?: string;
    bodyClassName?: string;
}

/**
 * Tarjeta común del panel. Único estilo de encabezado para todas las secciones:
 * título, descripción opcional y acción opcional; el cuerpo lleva el contenido.
 */
export function AdminCard({
    title,
    description,
    action,
    error,
    children,
    footer,
    className,
    bodyClassName,
}: AdminCardProps) {
    return (
        <div
            className={cn(
                "flex flex-col overflow-hidden rounded-lg border border-border-strong/30 bg-surface-primary shadow-2xs",
                error && "border-status-error/50",
                className,
            )}
        >
            {(title || description || action) && (
                <div className="flex items-start justify-between gap-4 border-b border-border-primary bg-surface-secondary/70 px-4 py-2.5">
                    <div className="min-w-0">
                        {title && <h3 className={cn("flex items-center gap-2 text-sm font-semibold text-text-primary", error && "text-status-error")}><span aria-hidden className="h-3.5 w-1 rounded-full bg-brand-accent" />{title}</h3>}
                        {description && <p className="mt-0.5 text-xs text-text-tertiary">{description}</p>}
                    </div>
                    {action && <div className="shrink-0">{action}</div>}
                </div>
            )}

            <div className={cn("flex-1 p-4", bodyClassName)}>
                {error && <p className="mb-4 text-xs font-medium text-status-error">{error}</p>}
                {children}
            </div>

            {footer && (
                <div className="flex items-center justify-end gap-2 rounded-b-lg border-t border-border-secondary bg-surface-secondary/60 px-5 py-3">
                    {footer}
                </div>
            )}
        </div>
    );
}
