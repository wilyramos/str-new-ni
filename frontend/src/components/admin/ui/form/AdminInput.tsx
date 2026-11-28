// File: frontend/components/admin/ui/form/AdminInput.tsx
import React, { forwardRef } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface AdminInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    hasError?: boolean;
}

/** Input compacto del panel: borde visible, foco en el acento de marca. */
export const AdminInput = forwardRef<HTMLInputElement, AdminInputProps>(
    ({ className, hasError, ...props }, ref) => {
        return (
            <Input
                ref={ref}
                className={cn(
                    "h-9 border-border-strong/50 bg-surface-primary text-sm text-text-primary placeholder:text-text-tertiary/70",
                    "transition-colors hover:border-border-strong focus-visible:border-brand-accent focus-visible:ring-2 focus-visible:ring-brand-accent/20",
                    hasError && "border-status-error hover:border-status-error focus-visible:border-status-error focus-visible:ring-status-error/20",
                    className,
                )}
                {...props}
            />
        );
    },
);
AdminInput.displayName = "AdminInput";
