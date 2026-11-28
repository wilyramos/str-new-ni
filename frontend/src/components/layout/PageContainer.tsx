// File: frontend/src/components/layout/PageContainer.tsx
// Contenedor único de la tienda: mismo ancho máximo y márgenes laterales en todas las páginas
// (alineado con la barra de navegación, el catálogo y el pie de página).

import { cn } from "@/lib/utils";

/** Clases del contenedor, para los pocos casos que no pueden usar el componente. */
export const PAGE_CONTAINER = "mx-auto w-full max-w-[1600px] px-4 md:px-8";

export default function PageContainer({
    children,
    className,
    as: Tag = "div",
}: {
    children: React.ReactNode;
    className?: string;
    as?: "div" | "section" | "main" | "article";
}) {
    return <Tag className={cn(PAGE_CONTAINER, "pb-16 md:pb-20", className)}>{children}</Tag>;
}
