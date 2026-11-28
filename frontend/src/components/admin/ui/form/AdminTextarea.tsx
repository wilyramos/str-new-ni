// File: frontend/components/admin/ui/form/AdminTextarea.tsx
import React, { forwardRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface AdminTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    hasError?: boolean;
}

/** Área de texto del panel, con el mismo estilo que AdminInput. */
export const AdminTextarea = forwardRef<HTMLTextAreaElement, AdminTextareaProps>(
    ({ className, hasError, ...props }, ref) => {
        return (
            <Textarea
                ref={ref}
                className={cn(
                    "min-h-20 resize-y border-border-strong/50 bg-surface-primary text-sm text-text-primary placeholder:text-text-tertiary/70",
                    "transition-colors hover:border-border-strong focus-visible:border-brand-accent focus-visible:ring-2 focus-visible:ring-brand-accent/20",
                    hasError && "border-status-error hover:border-status-error focus-visible:border-status-error focus-visible:ring-status-error/20",
                    className,
                )}
                {...props}
            />
        );
    },
);
AdminTextarea.displayName = "AdminTextarea";
