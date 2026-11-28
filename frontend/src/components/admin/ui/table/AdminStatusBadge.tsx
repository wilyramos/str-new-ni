// File: frontend/components/admin/ui/table/AdminStatusBadge.tsx
import React from "react";
import { cn } from "@/lib/utils";

export type AdminStatusTone = "success" | "muted" | "warning" | "danger" | "info";

const TONE: Record<AdminStatusTone, string> = {
    success: "bg-status-success-light text-status-success-text",
    muted: "bg-surface-secondary text-text-tertiary",
    warning: "bg-status-warning-light text-status-warning-text",
    danger: "bg-status-error-light text-status-error",
    info: "bg-status-info-light text-status-info",
};

/** Etiqueta de estado uniforme para tablas (activo, oculto, agotado, etc.). */
export default function AdminStatusBadge({ label, tone = "muted" }: { label: React.ReactNode; tone?: AdminStatusTone }) {
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                TONE[tone],
            )}
        >
            {label}
        </span>
    );
}
