import type { UsersPage } from "@/features/user/schemas/user.schema";
import ClientsTableFilters from "./ClientsTableFilters";
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from "@/components/ui/table";

type Props = { clients: UsersPage };

export default function ClientsTable({ clients }: Props) {
    const clientes = clients.users;

    return (
        <div className="w-full b overflow-hidden ">
            <Table>
                <TableHeader className="bg-surface-secondary/50">
                    <TableRow className="hover:bg-transparent border-b border-border-primary/60">
                        <TableHead className="font-bold text-xs uppercase text-text-primary">Nombre</TableHead>
                        <TableHead className="font-bold text-xs uppercase text-text-primary">Email</TableHead>
                        <TableHead className="font-bold text-xs uppercase text-text-primary">Teléfono</TableHead>
                        <TableHead className="font-bold text-xs uppercase text-text-primary">Documento</TableHead>
                        <TableHead className="font-bold text-xs uppercase text-text-primary">Rol</TableHead>
                    </TableRow>
                    <ClientsTableFilters />
                </TableHeader>

                <TableBody className="divide-y divide-border/40">
                    {clientes.length > 0 ? (
                        clientes.map((client) => (
                            <TableRow key={client._id} className="hover:bg-surface-secondary/40 transition-colors">
                                <TableCell className="text-sm font-bold text-text-primary">
                                    {client.nombre} {client.apellidos || ""}
                                </TableCell>
                                <TableCell className="text-sm text-text-tertiary">{client.email}</TableCell>
                                <TableCell className="text-sm text-text-tertiary font-mono">{client.telefono || "—"}</TableCell>
                                <TableCell className="text-sm text-text-tertiary font-mono">
                                    {client.numeroDocumento || "—"}
                                </TableCell>
                                <TableCell>
                                    <span className="inline-flex px-2 py-0.5 rounded-sm bg-surface-secondary text-[10px] font-bold uppercase tracking-wider text-action-cta border border-action-cta/10">
                                        {client.rol}
                                    </span>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center text-text-tertiary font-medium text-xs">
                                No se encontraron clientes registrados.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}