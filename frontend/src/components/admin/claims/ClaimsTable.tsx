// File: frontend/components/admin/claims/ClaimsTable.tsx
"use client";

import { useRouter } from "next/navigation";
import { Claim } from "@/features/claim/schemas/claim.schema";
import Pagination from "@/components/ui/pagination";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminStatusBadge, { type AdminStatusTone } from "@/components/admin/ui/table/AdminStatusBadge";

interface ClaimsTableProps {
    claims: Claim[];
    total: number;
    page: number;
    pages: number;
}

const ESTADO_TONE: Record<string, AdminStatusTone> = {
    Resuelto: "success",
    "En Proceso": "warning",
    Pendiente: "danger",
};

export default function ClaimsTable({ claims, total, page, pages }: ClaimsTableProps) {
    const router = useRouter();

    const columns: AdminTableColumn<Claim>[] = [
        {
            key: "correlativo",
            header: "Correlativo",
            cell: (claim) => <span className="font-mono text-xs font-semibold text-text-primary">{claim.correlativo}</span>,
        },
        {
            key: "consumidor",
            header: "Consumidor",
            cell: (claim) => (
                <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium text-text-primary">{claim.consumer.nombres}</span>
                    <span className="truncate text-xs text-text-tertiary">{claim.consumer.email}</span>
                </div>
            ),
        },
        {
            key: "documento",
            header: "Documento",
            hideBelow: "md",
            cell: (claim) => (
                <div className="flex flex-col text-xs">
                    <span>{claim.consumer.numeroDocumento}</span>
                    <span className="text-[10px] uppercase text-text-tertiary">{claim.consumer.tipoDocumento}</span>
                </div>
            ),
        },
        {
            key: "tipo",
            header: "Tipo",
            hideBelow: "lg",
            cell: (claim) => <span className="text-xs font-semibold text-text-primary">{claim.detail.tipoReclamo}</span>,
        },
        {
            key: "estado",
            header: "Estado",
            align: "center",
            cell: (claim) => (
                <AdminStatusBadge label={claim.resolution.estado} tone={ESTADO_TONE[claim.resolution.estado] ?? "danger"} />
            ),
        },
        {
            key: "fecha",
            header: "Registrado",
            align: "right",
            hideBelow: "sm",
            cell: (claim) => (
                <span className="text-xs text-text-tertiary">
                    {new Date(claim.createdAt).toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" })}
                </span>
            ),
        },
    ];

    return (
        <div className="space-y-4">
            <AdminTable
                columns={columns}
                rows={claims}
                getRowKey={(claim) => claim._id}
                onRowClick={(claim) => router.push(`/admin/claims/${claim._id}`)}
                empty={{ title: "No hay reclamos", description: "No hay hojas de reclamación con los filtros aplicados." }}
            />

            {pages > 1 && (
                <div className="flex flex-col items-center gap-3 border-t border-border-primary pt-4 sm:flex-row sm:justify-between">
                    <p className="text-xs font-medium text-text-tertiary">
                        Página <span className="font-semibold text-text-primary">{page}</span> de{" "}
                        <span className="font-semibold text-text-primary">{pages}</span> ({total} reclamos en total)
                    </p>
                    <Pagination currentPage={page} totalPages={pages} limit={10} pathname="/admin/claims" />
                </div>
            )}
        </div>
    );
}
