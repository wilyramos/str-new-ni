// File: frontend/components/admin/ui/form/AdminFormCard.tsx
import React from "react";
import { AdminCard } from "@/components/admin/layout/admin-card";

interface AdminFormCardProps {
    title: string;
    description?: string;
    headerAction?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
    contentClassName?: string;
    /** Error a nivel de tarjeta (por ejemplo, en listas de campos). */
    error?: string;
}

/** Alias de formulario de AdminCard: mismo encabezado y cuerpo que el resto del panel. */
export function AdminFormCard({
    title,
    description,
    headerAction,
    children,
    className,
    contentClassName,
    error,
}: AdminFormCardProps) {
    return (
        <AdminCard
            title={title}
            description={description}
            action={headerAction}
            error={error}
            className={className}
            bodyClassName={contentClassName}
        >
            {children}
        </AdminCard>
    );
}
