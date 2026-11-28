// File: app/(admin)/admin/claims/page.tsx
import { ClaimService } from "@/features/claim/services/claim-service";
import ClaimsTable from "@/components/admin/claims/ClaimsTable";
import AdminFilters from "@/components/admin/ui/filters/AdminFilters";
import { Suspense } from "react";
import AdminListPage from "@/components/admin/ui/page/AdminListPage";

interface PageProps {
    searchParams: Promise<{
        estado?: string;
        search?: string;
        page?: string;
    }>;
}

export const metadata = {
    title: "Libro de Reclamaciones - Panel de Administración",
};

export default async function AdminClaimsPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const currentPage = params.page ? parseInt(params.page, 10) : 1;
    const currentEstado = params.estado || undefined;
    const currentSearch = params.search || undefined;

    const response = await ClaimService.getAllAdminClaims({
        estado: currentEstado,
        search: currentSearch,
        page: currentPage,
        limit: 10,
    });

    return (
        <AdminListPage
            title="Libro de reclamaciones"
            description="Incidencias, quejas y reclamos registrados por tus clientes."
            count={response.total}
            breadcrumbItems={[{ label: "Panel", href: "/admin" }]}
            breadcrumbCurrent="Reclamaciones"
            filters={
                <AdminFilters
                    fields={[
                        { kind: "search", param: "search", placeholder: "Buscar por correlativo, nombre, DNI/RUC o email…", initial: currentSearch },
                        {
                            kind: "select",
                            param: "estado",
                            label: "Estado",
                            allLabel: "Todos los estados",
                            initial: currentEstado,
                            options: [
                                { value: "Pendiente", label: "Pendiente" },
                                { value: "En Proceso", label: "En proceso" },
                                { value: "Resuelto", label: "Resuelto" },
                            ],
                        },
                    ]}
                />
            }
        >
            <Suspense fallback={<div className="h-40 w-full animate-pulse bg-surface-secondary" />}>
                <ClaimsTable
                    claims={response.data}
                    total={response.total}
                    page={response.page}
                    pages={response.pages}
                />
            </Suspense>
        </AdminListPage>
    );
}
