// File: frontend/components/admin/inventory/InventoryTable.tsx

import Image from "next/image";
import { InventoryItem } from "@/features/inventory/schemas/inventory.schema";
import AdjustStockModal from "./AdjustStockModal";
import InventoryStatusBadge from "./InventoryStatusBadge";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";

interface Props {
    items: InventoryItem[];
}

export default function InventoryTable({ items }: Props) {
    const columns: AdminTableColumn<InventoryItem>[] = [
        {
            key: "producto",
            header: "Producto / variante",
            cell: (item) => (
                <div className="flex items-center gap-3">
                    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded border border-border-primary bg-surface-primary p-0.5">
                        <Image
                            src={item.imagen || "/placeholder.png"}
                            alt={item.nombre}
                            width={32}
                            height={32}
                            className="object-contain"
                            unoptimized
                        />
                    </div>
                    <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-semibold text-text-primary">{item.nombre}</span>
                        {item.hasVariants && <span className="text-[11px] text-text-tertiary">Variante</span>}
                    </div>
                </div>
            ),
        },
        {
            key: "sku",
            header: "SKU",
            hideBelow: "md",
            cell: (item) => (
                <code className="select-all rounded border border-border-primary/40 bg-surface-secondary px-1.5 py-0.5 font-mono text-[11px]">
                    {item.sku}
                </code>
            ),
        },
        {
            key: "precio",
            header: "Precio",
            align: "right",
            hideBelow: "lg",
            cell: (item) => <span className="font-mono text-xs font-semibold text-text-primary">S/ {item.price.toFixed(2)}</span>,
        },
        {
            key: "stock",
            header: "Stock",
            align: "right",
            cell: (item) => <span className="font-mono text-xs font-bold text-text-primary">{item.stock} un.</span>,
        },
        {
            key: "estado",
            header: "Estado",
            align: "center",
            cell: (item) => <InventoryStatusBadge stock={item.stock} />,
        },
        {
            key: "accion",
            header: "Acción",
            align: "right",
            cell: (item) => <AdjustStockModal item={item} />,
        },
    ];

    return (
        <AdminTable
            columns={columns}
            rows={items}
            getRowKey={(item) => `${item.productId}_${item.variantId || "base"}`}
            empty={{
                title: "Sin registros de inventario",
                description: "No hay productos que coincidan con los filtros aplicados.",
            }}
        />
    );
}
