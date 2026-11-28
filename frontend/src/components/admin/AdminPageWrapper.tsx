// File: frontend/components/admin/AdminPageWrapper.tsx

import React from "react";
import BackButton from "@/components/shared/BackButton";
import Breadcrumbs from "@/components/ui/breadcrumbs";
import { H1 } from "../ui/typography";

type BreadcrumbItem = {
    label: string;
    href: string;
};

/** Ancho máximo del contenido: formularios estrechos, listados y reportes anchos. */
const CONTENT_WIDTH = {
    md: "max-w-3xl",
    lg: "max-w-4xl",
    xl: "max-w-6xl",
    full: "max-w-screen-2xl",
} as const;

type AdminPageWrapperProps = {
    title: string;
    children: React.ReactNode;
    breadcrumbItems?: BreadcrumbItem[];
    breadcrumbCurrent?: string;
    showBackButton?: boolean;
    actions?: React.ReactNode;
    /** Etiqueta pequeña junto al título, por ejemplo un conteo. */
    badge?: React.ReactNode;
    /** Texto breve bajo el título. */
    description?: string;
    contentWidth?: keyof typeof CONTENT_WIDTH;
};

export default function AdminPageWrapper({
    title,
    children,
    breadcrumbItems = [],
    breadcrumbCurrent,
    showBackButton = true,
    actions,
    badge,
    description,
    contentWidth = "full",
}: AdminPageWrapperProps) {
    const hasBreadcrumb = breadcrumbItems.length > 0 || breadcrumbCurrent;

    return (
        <div className="flex min-h-full flex-col bg-surface-secondary text-text-primary">
            {/* ── HEADER ── */}
            <header className="shrink-0 border-b border-border-primary bg-surface-primary px-4 py-4 md:px-6">
                <div className="max-w-screen-2xl mx-auto space-y-2">
                    {/* Breadcrumb */}
                    {hasBreadcrumb && (
                        <Breadcrumbs
                            items={breadcrumbItems}
                            current={breadcrumbCurrent}
                        />
                    )}

                    {/* Title & Actions */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <div className="flex min-w-0 items-center gap-3">
                                <H1>{title}</H1>
                                {badge && <div className="flex items-center">{badge}</div>}
                            </div>
                            {description && (
                                <p className="mt-0.5 text-sm text-text-tertiary">{description}</p>
                            )}
                        </div>

                        <div className="flex items-center gap-3 self-end sm:self-auto">
                            {actions && (
                                <div className="flex items-center gap-2">{actions}</div>
                            )}
                            {actions && showBackButton && (
                                <div className="h-4 w-px bg-border-primary hidden sm:block" />
                            )}
                            {showBackButton && (
                                <BackButton />
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* ── CONTENT ── */}
            <section className="flex-1 px-4 py-6 md:px-6">
                <div className={`${CONTENT_WIDTH[contentWidth]} mx-auto`}>
                    {children}
                </div>
            </section>
        </div>
    );
}