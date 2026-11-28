// File: frontend/app/admin/discounts/page.tsx

import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import AdminPaginationFooter from "@/components/admin/ui/page/AdminPaginationFooter";
import AdminSearchFilter from "@/components/admin/ui/filters/AdminSearchFilter";
import DiscountTable from "@/components/admin/discounts/DiscountTable";
import NewDiscountButton from "@/components/admin/discounts/NewDiscountButton";

import { getTokenOptional } from "@/auth/dal";
import { discountService } from "@/features/discount/services/discount-service";
import { type DiscountResponse } from "@/features/discount/schemas/discount.schema";

interface PageProps {
    searchParams: Promise<{
        page?: string;
        limit?: string;
        search?: string;
    }>;
}

export default async function AdminDiscountsPage({ searchParams }: PageProps) {
    const token = await getTokenOptional();

    const params = await searchParams;
    const page = Math.max(1, Number(params.page ?? 1));
    const limit = Math.max(1, Number(params.limit ?? 10));
    const search = params.search?.trim() || "";

    let discounts: DiscountResponse[] = [];
    let meta = { total: 0, page: 1, pages: 1, limit };

    try {
        const discountData = await discountService.getAllDiscounts({ page, limit, search }, token);
        discounts = discountData.items;
        meta = {
            total: discountData.meta.total ?? 0,
            page: discountData.meta.page ?? page,
            pages: discountData.meta.pages ?? 1,
            limit: discountData.meta.limit ?? limit,
        };
    } catch (error) {
        console.error("[AdminDiscountsPage] Error al cargar la lista de cupones:", error);
    }

    return (
        <AdminListPage
            title="Cupones y descuentos"
            description="Códigos promocionales, descuentos automáticos y su uso."
            count={meta.total}
            breadcrumbItems={[{ label: "Ventas", href: "/admin/orders-v2" }]}
            breadcrumbCurrent="Cupones"
            actions={<NewDiscountButton />}
            filters={<AdminSearchFilter placeholder="Buscar por código de cupón…" initial={params.search} />}
            pagination={
                <AdminPaginationFooter
                    shown={discounts.length}
                    total={meta.total}
                    noun="cupones"
                    currentPage={meta.page}
                    totalPages={meta.pages}
                    limit={meta.limit}
                    pathname="/admin/discounts"
                />
            }
        >
            <DiscountTable discounts={discounts} />
        </AdminListPage>
    );
}
