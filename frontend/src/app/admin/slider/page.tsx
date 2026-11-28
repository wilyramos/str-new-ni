//File: frontend/app/admin/slider/page.tsx

import { SliderService } from "@/features/slider/services/slider-service";
import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import AdminPaginationFooter from "@/components/admin/ui/page/AdminPaginationFooter";
import NuevoBanner from "@/components/admin/slider/NuevoBanner";
import AdminFilters from "@/components/admin/ui/filters/AdminFilters";
import SliderTable from "@/components/admin/slider/SliderTable";

interface SearchParams {
    page?: string;
    limit?: string;
    search?: string;
    isActive?: string;
}

interface PageProps {
    searchParams: Promise<SearchParams>;
}

export default async function SliderPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const page = Math.max(1, Number(params.page ?? 1));
    const limit = Math.max(1, Number(params.limit ?? 10));
    const search = params.search?.trim() || undefined;
    const isActive =
        params.isActive === "true" ? true :
        params.isActive === "false" ? false :
        undefined;

    const { data: banners, total, pages } = await SliderService.getAllAdmin({
        page,
        limit,
        search,
        isActive,
    });

    return (
        <AdminListPage
            title="Slider principal"
            description="Banners del carrusel de la portada, con su programación y orden."
            count={total}
            breadcrumbCurrent="Slider"
            actions={<NuevoBanner />}
            filters={
                <AdminFilters
                    fields={[
                        { kind: "search", param: "search", placeholder: "Buscar banner…", initial: params.search },
                        {
                            kind: "select",
                            param: "isActive",
                            label: "Estado",
                            allLabel: "Todos los estados",
                            initial: params.isActive,
                            options: [
                                { value: "true", label: "Activos" },
                                { value: "false", label: "Inactivos" },
                            ],
                        },
                    ]}
                />
            }
            pagination={
                <AdminPaginationFooter
                    shown={banners.length}
                    total={total}
                    noun="banners"
                    currentPage={page}
                    totalPages={pages}
                    limit={limit}
                    pathname="/admin/slider"
                />
            }
        >
            <SliderTable banners={banners} />
        </AdminListPage>
    );
}
