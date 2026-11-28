// File: frontend/app/(admin)/admin/orders-v2/page.tsx

import { orderService } from "@/features/order/services/order-service";
import { orderService as orderV3 } from "@/features/order/services/order-v3.service";
import { verifySession } from "@/auth/dal";
import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import AdminPaginationFooter from "@/components/admin/ui/page/AdminPaginationFooter";
import OrderFiltersV2 from "@/features/order/components/admin/orders/OrderFiltersV2";
import OrderTableV2 from "@/features/order/components/admin/orders/OrderTableV2";
import OrderStatsCards from "@/features/order/components/admin/orders/OrderStatsCards";
import type { OrderStatus } from "@/features/order/schemas/order.schema";

interface SearchParams {
    page?: string;
    limit?: string;
    status?: string;
    email?: string;
    userId?: string;
    from?: string;
    to?: string;
}

interface PageProps {
    searchParams: Promise<SearchParams>;
}

// Helpers de fecha para el servidor
function formatDateToString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getDefaultStartDate(): Date {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d;
}

export default async function AdminOrdersPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const page = Math.max(1, Number(params.page ?? 1));
    const limit = Math.max(1, Number(params.limit ?? 20));

    // Sin fechas en la URL: últimos 7 días por defecto
    const defaultStartStr = formatDateToString(getDefaultStartDate());
    const defaultEndStr = formatDateToString(new Date());

    const activeFrom = params.from || defaultStartStr;
    const activeTo = params.to || defaultEndStr;

    const filters = {
        page,
        limit,
        status: params.status?.trim() as OrderStatus | undefined,
        email: params.email?.trim() || undefined,
        userId: params.userId?.trim() || undefined,
        from: activeFrom,
        to: activeTo,
    };

    const { token } = await verifySession();
    const [{ orders, meta }, stats] = await Promise.all([
        orderV3.listAdmin(filters, token),
        orderService.getOrderStats({ from: filters.from, to: filters.to }),
    ]);

    return (
        <AdminListPage
            title="Pedidos"
            description="Pedidos de la tienda en línea: estado, pago y envío."
            count={meta.total}
            summary={<OrderStatsCards stats={stats} />}
            filters={
                <OrderFiltersV2
                    filters={{
                        status: params.status,
                        email: params.email,
                        from: activeFrom,
                        to: activeTo,
                    }}
                />
            }
            pagination={
                <AdminPaginationFooter
                    shown={orders.length}
                    total={meta.total}
                    noun="pedidos"
                    currentPage={meta.page}
                    totalPages={meta.pages}
                    limit={meta.limit || limit}
                    pathname="/admin/orders-v2"
                />
            }
        >
            <OrderTableV2 orders={orders} />
        </AdminListPage>
    );
}
