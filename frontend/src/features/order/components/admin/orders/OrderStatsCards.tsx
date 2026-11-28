// File: components/admin/orders/OrderStatsCards.tsx

import { type OrderShopifyStats } from "@/features/order/schemas/order.schema";
import { formatPrice } from "@/lib/utils";
import AdminStatsRow from "@/components/admin/ui/page/AdminStatsRow";

interface Props {
    stats: OrderShopifyStats;
}

export default function OrderStatsCards({ stats }: Props) {
    return (
        <AdminStatsRow
            stats={[
                { label: "Órdenes pagadas", value: stats.paidOrders, hint: "Pagos confirmados" },
                { label: "Items descontados", value: stats.itemsDiscounted, hint: "Unidades fuera de stock" },
                { label: "Ingresos cobrados", value: formatPrice(stats.paidRevenue), hint: "Ventas efectivas", tone: "success" },
                { label: "Por despachar", value: stats.pendingFulfillment, hint: "Pagados en preparación", tone: "warning" },
                { label: "Reembolsos", value: formatPrice(stats.salesReversals), hint: "Stock restituido", tone: "danger" },
            ]}
        />
    );
}
