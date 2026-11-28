// File: frontend/app/admin/pages/page.tsx

import { PageService } from "@/features/page/page/page.service";
import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import AdminPaginationFooter from "@/components/admin/ui/page/AdminPaginationFooter";
import AdminFilters from "@/components/admin/ui/filters/AdminFilters";
import PageTableList from "@/features/page/page/admin/PageTableList";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getPublicPage } from "@/features/page/public/public-page.service";
import { STORE_PAGE_ROUTES } from "@/features/page/public/store-pages";
import StorePagesSummary from "@/features/page/page/admin/StorePagesSummary";

interface SearchParams {
    page?: string;
    limit?: string;
    isActive?: string;
}

interface PageProps {
    searchParams: Promise<SearchParams>;
}

export default async function AdminPagesPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const page = Math.max(1, Number(params.page ?? 1));
    const limit = Math.max(1, Number(params.limit ?? 10));

    const [res, storePages] = await Promise.all([
        PageService.getAllPages(page, limit),
        Promise.all(STORE_PAGE_ROUTES.map(async (route) => ({ ...route, customized: !!(await getPublicPage(route.slug)) }))),
    ]);

    const pagesData = res?.data || [];
    const total = Number(res?.meta?.total ?? 0);
    const totalPages = Math.max(1, Number(res?.meta?.pages ?? 1));

    return (
        <AdminListPage
            title="Páginas"
            description="Textos legales, de ayuda y páginas propias de la tienda."
            count={total}
            breadcrumbCurrent="Páginas"
            actions={
                <Button asChild size="sm">
                    <Link href="/admin/pages/new">
                        <Plus />
                        Nueva página
                    </Link>
                </Button>
            }
            summary={<StorePagesSummary pages={storePages} />}
            filters={
                <AdminFilters
                    fields={[
                        {
                            kind: "select",
                            param: "isActive",
                            label: "Estado",
                            allLabel: "Todos los estados",
                            initial: params.isActive,
                            options: [
                                { value: "true", label: "Activas" },
                                { value: "false", label: "Inactivas" },
                            ],
                        },
                    ]}
                />
            }
            pagination={
                <AdminPaginationFooter
                    shown={pagesData.length}
                    total={total}
                    noun="páginas"
                    currentPage={page}
                    totalPages={totalPages}
                    limit={limit}
                    pathname="/admin/pages"
                />
            }
        >
            <PageTableList initialPages={pagesData} />
        </AdminListPage>
    );
}
