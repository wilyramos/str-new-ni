import { AdvertisementService } from "@/features/advertisement/services/advertisement-service";
import { verifySession } from "@/auth/dal";
import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import AdminPaginationFooter from "@/components/admin/ui/page/AdminPaginationFooter";
import AdminFilters from "@/components/admin/ui/filters/AdminFilters";
import { AD_LAYOUT_LABELS } from "@/features/advertisement/schemas/advertisement.schema";
import AdvertisementTableList from "@/features/advertisement/components/admin/advertisements/AdvertisementTableList";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { AdLayout } from "@/features/advertisement/schemas/advertisement.schema";

interface SearchParams {
    page?: string;
    limit?: string;
    layout?: string;
    isActive?: string;
}

interface PageProps {
    searchParams: Promise<SearchParams>;
}

export default async function AdminAdvertisementsPage({ searchParams }: PageProps) {
    const session = await verifySession();
    const params = await searchParams;

    const page = Math.max(1, Number(params.page ?? 1));
    const limit = Math.max(1, Number(params.limit ?? 10));
    const layoutFilter = params.layout?.trim() as AdLayout | undefined;

    const res = await AdvertisementService.getAllPaginated(page, limit, session.token);

    const advertisements = res?.data || [];
    const total = Number(res?.meta?.total ?? 0);
    const pages = Math.max(1, Number(res?.meta?.pages ?? 1));

    return (
        <AdminListPage
            title="Campañas y avisos"
            description="Avisos publicitarios que se muestran en la tienda."
            count={total}
            breadcrumbCurrent="Avisos"
            actions={
                <Button asChild size="sm">
                    <Link href="/admin/advertisements/create">
                        <Plus />
                        Nueva campaña
                    </Link>
                </Button>
            }
            filters={
                <AdminFilters
                    fields={[
                        {
                            kind: "select",
                            param: "layout",
                            label: "Formato",
                            allLabel: "Todos los formatos",
                            initial: layoutFilter,
                            options: Object.entries(AD_LAYOUT_LABELS).map(([value, label]) => ({ value, label })),
                        },
                        {
                            kind: "select",
                            param: "isActive",
                            label: "Publicación",
                            allLabel: "Todos los estados",
                            initial: params.isActive,
                            options: [
                                { value: "true", label: "Activos (visibles)" },
                                { value: "false", label: "Pausados (ocultos)" },
                            ],
                        },
                    ]}
                />
            }
            pagination={
                <AdminPaginationFooter
                    shown={advertisements.length}
                    total={total}
                    noun="anuncios"
                    currentPage={page}
                    totalPages={pages}
                    limit={limit}
                    pathname="/admin/advertisements"
                />
            }
        >
            <AdvertisementTableList initialAds={advertisements} />
        </AdminListPage>
    );
}
