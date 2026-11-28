// File: frontend/components/admin/ui/form/FormLayouts.tsx
"use client";

import React from "react";
import { cn } from "@/lib/utils";

// ── 1. SECCIÓN DE FORMULARIO ────────────────────────────────────────────────
export interface FormSectionProps {
    title: string;
    description?: string;
    action?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}

export const FormSection: React.FC<FormSectionProps> = ({
    title,
    description,
    action,
    children,
    className,
}) => {
    return (
        <div className={cn("flex flex-col overflow-hidden rounded-lg border border-border-strong/30 bg-surface-primary", className)}>
            <div className="flex items-start justify-between gap-4 border-b border-border-primary bg-surface-secondary/70 px-4 py-2.5">
                <div className="min-w-0">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-text-primary"><span aria-hidden className="h-3.5 w-1 rounded-full bg-brand-accent" />{title}</h3>
                    {description && <p className="mt-0.5 text-xs text-text-tertiary">{description}</p>}
                </div>
                {action && <div className="shrink-0">{action}</div>}
            </div>
            <div className="space-y-4 p-4">{children}</div>
        </div>
    );
};

// ── 2. GRID CONFIGURABLE ────────────────────────────────────────────────────
export interface FormGridProps {
    cols?: 1 | 2 | 3 | 4;
    children: React.ReactNode;
    className?: string;
}

export const FormGrid: React.FC<FormGridProps> = ({ cols = 2, children, className }) => {
    const colClasses = {
        1: "grid-cols-1",
        2: "grid-cols-1 md:grid-cols-2",
        3: "grid-cols-1 md:grid-cols-3",
        4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
    };

    return <div className={cn("grid gap-4 items-start", colClasses[cols], className)}>{children}</div>;
};