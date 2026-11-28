//File: frontend/components/admin/products/ProductsTable.tsx

"use client";

import Link from "next/link";
import Image from "next/image";

import ProductMenuAction from "@/features/product/components/admin/products/list/ProductMenuActions";
import type { Product } from "@/features/product/schemas/product.schema";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminStatusBadge, { type AdminStatusTone } from "@/components/admin/ui/table/AdminStatusBadge";
import { categoryOf } from "@/features/product/schemas/product.schema";

interface ProductsTableProps {
    products: Product[];
}

/** Tono del stock: sin dato (muted), agotado (danger), bajo (warning), suficiente (success). */
function stockTone(stock: number | undefined): AdminStatusTone {
    if (stock === undefined) return "muted";
    if (stock === 0) return "danger";
    if (stock <= 5) return "warning";
    return "success";
}

export default function ProductsTable({ products }: ProductsTableProps) {
    const columns: AdminTableColumn<Product>[] = [
        {
            key: "producto",
            header: "Producto",
            cell: (product) => (
                <Link href={`/admin/products/${product._id}`} className="group flex items-center gap-3">
                    {product.imagenes?.[0] ? (
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded border border-border-primary bg-surface-secondary p-0.5">
                            <Image
                                src={product.imagenes[0]}
                                alt={product.nombre}
                                width={36}
                                height={36}
                                className="object-contain"
                                quality={20}
                                unoptimized
                            />
                        </div>
                    ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-border-primary bg-surface-secondary text-[9px] font-bold uppercase tracking-wider text-text-tertiary">
                            Sin foto
                        </div>
                    )}
                    <span className="line-clamp-2 text-sm font-medium text-text-primary transition-colors group-hover:text-brand-accent">
                        {product.nombre}
                    </span>
                </Link>
            ),
        },
        {
            key: "sku",
            header: "SKU",
            hideBelow: "sm",
            cell: (product) => <code className="font-mono text-xs text-text-tertiary">{product.sku || "—"}</code>,
        },
        {
            key: "precio",
            header: "Precio",
            align: "right",
            cell: (product) => <span className="font-mono text-sm font-semibold tabular-nums">S/ {product.precio?.toFixed(2)}</span>,
        },
        {
            key: "stock",
            header: "Stock",
            align: "center",
            cell: (product) => (
                <AdminStatusBadge label={product.stock !== undefined ? product.stock : "—"} tone={stockTone(product.stock)} />
            ),
        },
        {
            key: "marca",
            header: "Marca",
            hideBelow: "md",
            cell: (product) => <span className="block max-w-[120px] truncate text-sm text-text-tertiary">{product.brand?.nombre || "—"}</span>,
        },
        {
            key: "categoria",
            header: "Categoría",
            hideBelow: "lg",
            cell: (product) => <span className="block max-w-[140px] truncate text-sm text-text-tertiary">{categoryOf(product)?.nombre || "—"}</span>,
        },
        {
            key: "estado",
            header: "Estado",
            align: "center",
            cell: (product) => (
                <AdminStatusBadge label={product.isActive ? "Activo" : "Inactivo"} tone={product.isActive ? "success" : "muted"} />
            ),
        },
        {
            key: "acciones",
            header: "",
            align: "center",
            className: "w-12",
            cell: (product) => <ProductMenuAction productId={product._id} productSlug={product.slug} />,
        },
    ];

    return (
        <AdminTable
            columns={columns}
            rows={products}
            getRowKey={(product) => product._id}
            empty={{ title: "No hay productos", description: "Ajusta los filtros o crea un producto nuevo." }}
        />
    );
}
