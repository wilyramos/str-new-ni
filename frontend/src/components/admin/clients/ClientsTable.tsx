"use client";

import type { UsersPage, User } from "@/features/user/schemas/user.schema";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminStatusBadge from "@/components/admin/ui/table/AdminStatusBadge";

type Props = { clients: UsersPage };

const COLUMNS: AdminTableColumn<User>[] = [
    {
        key: "nombre",
        header: "Nombre",
        cell: (c) => <span className="font-semibold text-text-primary">{`${c.nombre} ${c.apellidos || ""}`.trim()}</span>,
    },
    {
        key: "email",
        header: "Email",
        cell: (c) => c.email,
    },
    {
        key: "telefono",
        header: "Teléfono",
        hideBelow: "md",
        cell: (c) => <span className="font-mono text-xs">{c.telefono || "—"}</span>,
    },
    {
        key: "documento",
        header: "Documento",
        hideBelow: "lg",
        cell: (c) => <span className="font-mono text-xs">{c.numeroDocumento || "—"}</span>,
    },
    {
        key: "rol",
        header: "Rol",
        cell: (c) => <AdminStatusBadge tone="info" label={c.rol} />,
    },
];

export default function ClientsTable({ clients }: Props) {
    return (
        <AdminTable
            columns={COLUMNS}
            rows={clients.users}
            getRowKey={(c) => c._id}
            empty={{ title: "No se encontraron clientes", description: "Prueba con otra búsqueda." }}
        />
    );
}
