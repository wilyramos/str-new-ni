// File: frontend/components/admin/ui/table/AdminRowActions.tsx
import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type AdminRowAction =
    | {
          kind?: "button";
          label: string;
          icon: React.ReactNode;
          onClick: () => void;
          tone?: "default" | "warning" | "info" | "danger";
          disabled?: boolean;
      }
    | {
          kind: "link";
          label: string;
          icon: React.ReactNode;
          href: string;
          tone?: "default" | "warning" | "info" | "danger";
      };

const TONE: Record<NonNullable<AdminRowAction["tone"]>, string> = {
    default: "hover:bg-surface-secondary hover:text-text-primary",
    warning: "hover:bg-status-warning-light hover:text-status-warning-text",
    info: "hover:bg-status-info-light hover:text-status-info",
    danger: "hover:bg-status-error/10 hover:text-status-error",
};

const BASE =
    "inline-flex h-8 w-8 items-center justify-center rounded-md text-text-tertiary transition-colors disabled:opacity-40";

/** Grupo de acciones de fila, solo iconos con etiqueta accesible. */
export default function AdminRowActions({ actions }: { actions: AdminRowAction[] }) {
    return (
        <div className="flex items-center justify-end gap-1">
            {actions.map((action) =>
                action.kind === "link" ? (
                    <Link
                        key={action.label}
                        href={action.href}
                        aria-label={action.label}
                        title={action.label}
                        className={cn(BASE, TONE[action.tone ?? "default"])}
                    >
                        {action.icon}
                    </Link>
                ) : (
                    <button
                        key={action.label}
                        type="button"
                        aria-label={action.label}
                        title={action.label}
                        onClick={action.onClick}
                        disabled={action.disabled}
                        className={cn(BASE, TONE[action.tone ?? "default"])}
                    >
                        {action.icon}
                    </button>
                ),
            )}
        </div>
    );
}
