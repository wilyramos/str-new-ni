import AddClientButton from "@/components/admin/clients/AddClientButton";
import ClientsTable from "@/components/admin/clients/ClientsTable";
import Pagination from "@/components/ui/pagination";
import getToken from "@/auth/token";
import { userService } from "@/features/user/services/user-v3.service";


type SearchParams = Promise<{
    page?: string;
    limit?: string;
    nombre?: string;
    email?: string;
    telefono?: string;
    numeroDocumento?: string;
}>;

export default async function pageClientesPOS({ searchParams }: { searchParams: SearchParams }) {

    const params = await searchParams;

    const currentPage = params.page ? parseInt(params.page, 10) : 1;
    const itemsPerPage = params.limit ? parseInt(params.limit, 10) : 10;


    const token = await getToken();
    const clients = token
        ? await userService
            .listClients(
                {
                    page: currentPage,
                    limit: itemsPerPage,
                    search: params.nombre ?? params.email ?? params.telefono ?? params.numeroDocumento,
                },
                token
            )
            .catch(() => null)
        : null;



    return (
        <>

            <AddClientButton />

            {clients && clients.users ? (

                <>
                    <ClientsTable clients={clients} />
                    <Pagination
                        currentPage={currentPage}
                        totalPages={Math.ceil(clients.totalUsers / itemsPerPage)}
                        limit={itemsPerPage}
                        pathname="/admin/clients"
                    />
                </>

            ) : (
                <div className="text-center py-12">
                    <p className="text-text-tertiary text-sm">No se encontraron clientes.</p>
                </div>
            )}
        </>
    )
}