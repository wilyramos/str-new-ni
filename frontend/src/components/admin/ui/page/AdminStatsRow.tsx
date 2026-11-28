// File: frontend/components/admin/ui/page/AdminStatsRow.tsx
import React from "react";
import { cn } from "@/lib/utils";

export type AdminStatTone = "default" | "success" | "warning" | "danger";

export interface AdminStat {
    label: string;
    value: React.ReactNode;
    hint?: string;
    tone?: AdminStatTone;
}

const VALUE_TONE: Record<AdminStatTone, string> = {
    default: "text-text-primary",
    success: "text-status-success-text",
    warning: "text-status-warning-text",
    danger: "text-status-error",
};

/** Fila de indicadores clave (KPI) con separadores; se usa al inicio de los listados. */
export default function AdminStatsRow({ stats, className }: { stats: AdminStat[]; className?: string }) {
    return (
        <div
            className={cn(
                "grid grid-cols-2 divide-y divide-border-primary rounded-lg border border-border-primary bg-surface-primary md:grid-cols-5 md:divide-x md:divide-y-0",
                className,
            )}
        >
            {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col gap-1 px-4 py-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">
                        {stat.label}
                    </span>
                    <span className={cn("font-mono text-2xl font-bold", VALUE_TONE[stat.tone ?? "default"])}>
                        {stat.value}
                    </span>
                    {stat.hint && <span className="text-[11px] text-text-tertiary">{stat.hint}</span>}
                </div>
            ))}
        </div>
    );
}
