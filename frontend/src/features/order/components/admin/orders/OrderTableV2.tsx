// File: components/admin/orders/OrderTableV2.tsx
"use client";

import Link from "next/link";
import { Eye, ShoppingBag } from "lucide-react";
import {
    type OrderResponse,
    ORDER_STATUS_LABELS,
    PAYMENT_STATUS_LABELS,
} from "@/features/order/schemas/order.schema";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminRowActions from "@/components/admin/ui/table/AdminRowActions";
import AdminStatusBadge, { type AdminStatusTone } from "@/components/admin/ui/table/AdminStatusBadge";

interface Props {
    orders: OrderResponse[];
}

const LOGISTICS_TONE: Record<string, AdminStatusTone> = {
    awaiting_payment: "warning",
    processing: "info",
    shipped: "info",
    delivered: "success",
    canceled: "danger",
    paid_but_out_of_stock: "warning",
};

const PAYMENT_TONE: Record<string, AdminStatusTone> = {
    approved: "success",
    pending: "warning",
    refunded: "info",
    rejected: "danger",
};

const formatMoney = (amount: number, currency: string = "PEN") =>
    new Intl.NumberFormat("es-PE", { style: "currency", currency }).format(amount);

export default function OrderTableV2({ orders }: Props) {
    const columns: AdminTableColumn<OrderResponse>[] = [
        {
            key: "numero",
            header: "N.º de pedido",
            cell: (order) => (
                <Link href={`/admin/orders-v2/${order._id}`} className="font-semibold text-brand-primary hover:underline">
                    {order.orderNumber}
                </Link>
            ),
        },
        {
            key: "fecha",
            header: "Fecha",
            hideBelow: "md",
            cell: (order) => (
                <span className="whitespace-nowrap text-xs text-text-tertiary">
                    {new Date(order.createdAt).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" })}
                </span>
            ),
        },
        {
            key: "cliente",
            header: "Cliente",
            cell: (order) => (
                <div className="flex min-w-0 flex-col">
                    <span className="max-w-[200px] truncate font-medium text-text-primary">
                        {order.customerProfile.nombre} {order.customerProfile.apellidos}
                    </span>
                    <span className="max-w-[200px] truncate text-[11px] text-text-tertiary">{order.customerProfile.email}</span>
                </div>
            ),
        },
        {
            key: "unidades",
            header: "Unidades",
            hideBelow: "lg",
            cell: (order) => {
                const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);
                return (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs text-text-tertiary">
                        <ShoppingBag className="h-3 w-3" />
                        {totalUnits} {totalUnits === 1 ? "unidad" : "unidades"}
                    </span>
                );
            },
        },
        {
            key: "pago",
            header: "Pago",
            cell: (order) => {
                const status = order.payment?.status;
                if (!status) return <AdminStatusBadge label="Sin pago" tone="muted" />;
                return (
                    <AdminStatusBadge
                        label={PAYMENT_STATUS_LABELS[status as keyof typeof PAYMENT_STATUS_LABELS] ?? status}
                        tone={PAYMENT_TONE[status] ?? "muted"}
                    />
                );
            },
        },
        {
            key: "logistica",
            header: "Logística",
            cell: (order) => (
                <AdminStatusBadge
                    label={ORDER_STATUS_LABELS[order.status as keyof typeof ORDER_STATUS_LABELS] ?? order.status}
                    tone={LOGISTICS_TONE[order.status] ?? "muted"}
                />
            ),
        },
        {
            key: "total",
            header: "Total",
            align: "right",
            cell: (order) => <span className="whitespace-nowrap font-mono text-xs font-semibold text-text-primary">{formatMoney(order.totalPrice, order.currency)}</span>,
        },
        {
            key: "acciones",
            header: "Acción",
            align: "right",
            cell: (order) => (
                <AdminRowActions actions={[{ kind: "link", label: "Ver detalle", icon: <Eye size={16} />, href: `/admin/orders-v2/${order._id}` }]} />
            ),
        },
    ];

    return (
        <AdminTable
            columns={columns}
            rows={orders}
            getRowKey={(order) => order._id}
            empty={{
                title: "No se encontraron pedidos",
                description: "Ajusta los criterios de búsqueda o limpia los filtros activos.",
            }}
        />
    );
}
