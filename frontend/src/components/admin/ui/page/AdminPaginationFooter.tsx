// File: frontend/components/admin/ui/page/AdminPaginationFooter.tsx
import Pagination from "@/components/ui/pagination";

interface AdminPaginationFooterProps {
    shown: number;
    total: number;
    /** Sustantivo en plural, por ejemplo "productos" o "usuarios". */
    noun: string;
    currentPage: number;
    totalPages: number;
    limit: number;
    pathname: string;
}

/** Resumen "Mostrando X de Y" con la paginación; no se muestra si no hay resultados. */
export default function AdminPaginationFooter({
    shown,
    total,
    noun,
    currentPage,
    totalPages,
    limit,
    pathname,
}: AdminPaginationFooterProps) {
    if (total === 0) return null;

    return (
        <div className="flex flex-col items-center gap-3 border-t border-border-primary pt-4">
            <p className="text-xs font-medium text-text-tertiary">
                Mostrando {shown} de {total} {noun}
            </p>
            <Pagination currentPage={currentPage} totalPages={totalPages} limit={limit} pathname={pathname} />
        </div>
    );
}
