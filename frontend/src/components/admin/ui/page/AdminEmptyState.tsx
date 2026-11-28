// File: frontend/components/admin/ui/page/AdminEmptyState.tsx
import React from "react";

interface AdminEmptyStateProps {
    title: string;
    description?: string;
    icon?: React.ReactNode;
    action?: React.ReactNode;
}

/** Estado vacío uniforme para listados y secciones sin datos. */
export default function AdminEmptyState({ title, description, icon, action }: AdminEmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            {icon && <div className="text-text-disabled">{icon}</div>}
            <p className="text-sm font-semibold text-text-primary">{title}</p>
            {description && <p className="max-w-sm text-sm text-text-tertiary">{description}</p>}
            {action}
        </div>
    );
}
