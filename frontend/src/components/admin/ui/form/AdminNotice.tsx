// File: frontend/components/admin/ui/form/AdminNotice.tsx
import React from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type AdminNoticeTone = "info" | "warning" | "success" | "error";

const TONE: Record<AdminNoticeTone, { box: string; icon: string; Icon: typeof Info }> = {
    info: { box: "border-status-info/30 bg-status-info-light text-status-info", icon: "text-status-info", Icon: Info },
    warning: { box: "border-status-warning/40 bg-status-warning-light text-status-warning-text", icon: "text-status-warning", Icon: AlertTriangle },
    success: { box: "border-status-success/30 bg-status-success-light text-status-success-text", icon: "text-status-success", Icon: CheckCircle2 },
    error: { box: "border-status-error/30 bg-status-error-light text-status-error", icon: "text-status-error", Icon: XCircle },
};

/** Aviso con color semántico: info, advertencia, éxito o error. */
export function AdminNotice({
    tone = "info",
    children,
    className,
}: {
    tone?: AdminNoticeTone;
    children: React.ReactNode;
    className?: string;
}) {
    const { box, icon, Icon } = TONE[tone];
    return (
        <div role={tone === "error" ? "alert" : "note"} className={cn("flex items-start gap-2 rounded-md border px-3 py-2 text-xs leading-relaxed", box, className)}>
            <Icon className={cn("mt-px size-3.5 shrink-0", icon)} />
            <div className="min-w-0">{children}</div>
        </div>
    );
}
