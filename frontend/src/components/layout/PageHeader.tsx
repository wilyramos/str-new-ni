// File: frontend/src/components/layout/PageHeader.tsx
// Cabecera común de página: ruta de navegación, título, subtítulo y acciones con el mismo espaciado.

import Breadcrumbs, { type BreadcrumbItem } from "@/components/ui/breadcrumbs";

interface PageHeaderProps {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    /** Migas intermedias (sin "Inicio" ni la página actual). */
    breadcrumbs?: BreadcrumbItem[];
    /** Texto de la página actual en las migas; por defecto, el título si es texto. */
    current?: string;
    actions?: React.ReactNode;
}

export default function PageHeader({ title, subtitle, breadcrumbs = [], current, actions }: PageHeaderProps) {
    const currentLabel = current ?? (typeof title === "string" ? title : undefined);

    return (
        <header className="space-y-5 pb-8 pt-6 md:pb-10">
            <Breadcrumbs items={breadcrumbs} current={currentLabel} />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0 space-y-2">
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary md:text-[32px]">{title}</h1>
                    {subtitle && <p className="max-w-2xl text-sm leading-relaxed text-text-secondary md:text-base">{subtitle}</p>}
                </div>
                {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
            </div>
        </header>
    );
}
