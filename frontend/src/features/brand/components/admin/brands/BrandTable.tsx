"use client";

import Image from "next/image";
import type { Brand } from "@/features/brand/schemas/brand.schema";
import { Button } from "@/components/ui/button";
import BrandDialog from "@/features/brand/components/admin/brands/BrandDialog";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminStatusBadge from "@/components/admin/ui/table/AdminStatusBadge";

export default function BrandTable({ brands }: { brands: Brand[] }) {
    const columns: AdminTableColumn<Brand>[] = [
        {
            key: "logo",
            header: "Logo",
            cell: (b) =>
                b.logo ? (
                    <Image
                        src={b.logo}
                        alt={b.nombre}
                        width={40}
                        height={40}
                        className="h-8 w-8 rounded border border-border-primary bg-surface-secondary object-contain"
                    />
                ) : (
                    <span className="text-text-tertiary">—</span>
                ),
        },
        {
            key: "nombre",
            header: "Nombre",
            cell: (b) => <span className="font-semibold text-text-primary">{b.nombre}</span>,
        },
        {
            key: "slug",
            header: "Slug",
            hideBelow: "md",
            cell: (b) => <span className="font-mono text-xs text-text-tertiary">{b.slug}</span>,
        },
        {
            key: "estado",
            header: "Estado",
            align: "center",
            cell: (b) => <AdminStatusBadge label={b.isActive ? "Activo" : "Inactivo"} tone={b.isActive ? "success" : "muted"} />,
        },
        {
            key: "acciones",
            header: "Acciones",
            align: "right",
            cell: (b) => (
                <BrandDialog
                    brand={b}
                    trigger={
                        <Button size="sm" variant="outline">
                            Editar
                        </Button>
                    }
                />
            ),
        },
    ];

    return (
        <AdminTable
            columns={columns}
            rows={brands}
            getRowKey={(b) => b._id}
            empty={{ title: "No hay marcas", description: "Crea la primera marca para asignarla a los productos." }}
        />
    );
}
