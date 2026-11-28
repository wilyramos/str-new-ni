// File: frontend/components/admin/discounts/DiscountTable.tsx

"use client";

import { Eye } from "lucide-react";
import { type DiscountResponse } from "@/features/discount/schemas/discount.schema";
import DiscountToggleStatusButton from "./DiscountToggleStatusButton";
import DiscountDeleteButton from "./DiscountDeleteButton";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminRowActions from "@/components/admin/ui/table/AdminRowActions";
import AdminStatusBadge from "@/components/admin/ui/table/AdminStatusBadge";

interface Props {
    discounts: DiscountResponse[];
}

function formatValor(disc: DiscountResponse) {
    if (disc.type === "BUY_X_GET_Y") {
        const buy = disc.bxgyConfig?.buyQuantity ?? "X";
        const get = disc.bxgyConfig?.getQuantity ?? "Y";
        return `Compra ${buy} · obtén ${get}`;
    }
    if (disc.type === "FREE_SHIPPING") return "Envío gratis";
    if (disc.type === "PERCENTAGE") return `${disc.value}%`;
    return `S/ ${disc.value.toFixed(2)}`;
}

export default function DiscountTable({ discounts }: Props) {
    const columns: AdminTableColumn<DiscountResponse>[] = [
        {
            key: "promocion",
            header: "Promoción",
            cell: (disc) => (
                <div className="flex min-w-0 flex-col gap-1">
                    <span className="font-semibold text-text-primary">{disc.title}</span>
                    <div className="flex items-center gap-2">
                        {disc.appliesVia === "AUTOMATIC" ? (
                            <AdminStatusBadge label="Automático" tone="info" />
                        ) : (
                            <code className="select-all rounded bg-surface-secondary px-1.5 py-0.5 font-mono text-xs font-bold text-text-primary">
                                {disc.code}
                            </code>
                        )}
                        {disc.description && (
                            <span className="line-clamp-1 text-xs text-text-tertiary">{disc.description}</span>
                        )}
                    </div>
                </div>
            ),
        },
        {
            key: "valor",
            header: "Valor",
            hideBelow: "md",
            cell: (disc) => <span className="font-mono text-xs font-bold">{formatValor(disc)}</span>,
        },
        {
            key: "minimo",
            header: "Monto mínimo",
            hideBelow: "lg",
            cell: (disc) => (
                <span className="font-mono text-xs">
                    {disc.minPurchaseAmount > 0 ? `S/ ${disc.minPurchaseAmount.toFixed(2)}` : "Sin mínimo"}
                </span>
            ),
        },
        {
            key: "usos",
            header: "Usos",
            align: "center",
            hideBelow: "md",
            cell: (disc) => (
                <span className="font-mono text-xs">
                    {disc.currentUsageCount} / {disc.usageLimitTotal ?? "∞"}
                </span>
            ),
        },
        {
            key: "vigencia",
            header: "Vigencia",
            hideBelow: "lg",
            cell: (disc) => (
                <div className="flex flex-col font-mono text-[11px] text-text-tertiary">
                    <span>Desde {new Date(disc.startDate).toLocaleDateString("es-PE")}</span>
                    <span>
                        Hasta{" "}
                        {disc.endDate ? new Date(disc.endDate).toLocaleDateString("es-PE") : "sin expiración"}
                    </span>
                </div>
            ),
        },
        {
            key: "estado",
            header: "Estado",
            align: "center",
            cell: (disc) => (
                <AdminStatusBadge label={disc.isActive ? "Activo" : "Inactivo"} tone={disc.isActive ? "success" : "muted"} />
            ),
        },
        {
            key: "acciones",
            header: "Acciones",
            align: "right",
            cell: (disc) => (
                <div className="flex items-center justify-end gap-1">
                    <AdminRowActions
                        actions={[
                            { kind: "link", label: "Ver detalle", icon: <Eye size={16} />, href: `/admin/discounts/${disc._id}` },
                        ]}
                    />
                    <DiscountToggleStatusButton id={disc._id} isActive={disc.isActive} />
                    <DiscountDeleteButton id={disc._id} title={disc.title} />
                </div>
            ),
        },
    ];

    return (
        <AdminTable
            columns={columns}
            rows={discounts}
            getRowKey={(disc) => disc._id}
            empty={{ title: "No hay cupones ni promociones", description: "Crea una promoción para empezar a aplicarla." }}
        />
    );
}
