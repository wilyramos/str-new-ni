import AddClientButton from "@/components/admin/clients/AddClientButton";
import ClientsTable from "@/components/admin/clients/ClientsTable";
import AdminFilters from "@/components/admin/ui/filters/AdminFilters";
import Pagination from "@/components/ui/pagination";
import getToken from "@/auth/token";
import { userService } from "@/features/user/services/user-v3.service";

type SearchParams = Promise<{
    page?: string;
    limit?: string;
    search?: string;
}>;

export default async function pageClientesPOS({ searchParams }: { searchParams: SearchParams }) {
    const params = await searchParams;

    const currentPage = params.page ? parseInt(params.page, 10) : 1;
    const itemsPerPage = params.limit ? parseInt(params.limit, 10) : 10;
    const search = params.search?.trim() || undefined;

    const token = await getToken();
    const clients = token
        ? await userService
            .listClients({ page: currentPage, limit: itemsPerPage, search }, token)
            .catch(() => null)
        : null;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <AdminFilters
                    fields={[{ kind: "search", param: "search", placeholder: "Buscar por nombre, email, teléfono o documento…", initial: params.search }]}
                />
                <AddClientButton />
            </div>

            {clients && clients.users ? (
                <>
                    <ClientsTable clients={clients} />
                    <Pagination
                        currentPage={currentPage}
                        totalPages={Math.ceil(clients.totalUsers / itemsPerPage)}
                        limit={itemsPerPage}
                        pathname="/pos/clientes"
                    />
                </>
            ) : (
                <div className="py-12 text-center">
                    <p className="text-sm text-text-tertiary">No se pudieron cargar los clientes.</p>
                </div>
            )}
        </div>
    );
}
