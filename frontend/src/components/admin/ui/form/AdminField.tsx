// File: frontend/components/admin/ui/form/AdminField.tsx
import React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface AdminFieldProps {
    label?: React.ReactNode;
    htmlFor?: string;
    error?: string;
    description?: string;
    required?: boolean;
    children: React.ReactNode;
    className?: string;
}

/** Campo de formulario: etiqueta clara, control, pista y error. */
export function AdminField({ label, htmlFor, error, description, required, children, className }: AdminFieldProps) {
    return (
        <div className={cn("flex flex-col gap-1.5", className)}>
            {label && (
                <Label
                    htmlFor={htmlFor}
                    className={cn("text-xs font-semibold text-text-primary", error && "text-status-error")}
                >
                    {label}
                    {required && <span className="ml-0.5 text-brand-accent">*</span>}
                </Label>
            )}

            {children}

            {error ? (
                <p className="text-[11px] font-medium text-status-error">{error}</p>
            ) : (
                description && <p className="text-[11px] text-text-tertiary">{description}</p>
            )}
        </div>
    );
}
