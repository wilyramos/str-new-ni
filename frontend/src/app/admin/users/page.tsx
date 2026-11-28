// File: frontend/app/admin/users/page.tsx

import { verifySession } from "@/auth/dal";
import { userService } from "@/features/user/services/user-v3.service";
import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import AdminPaginationFooter from "@/components/admin/ui/page/AdminPaginationFooter";
import NuevoClienteModal from "@/features/user/components/admin/users/NuevoClienteModal";
import AdminFilters from "@/components/admin/ui/filters/AdminFilters";
import { TipoDocumentoSchema } from "@/features/user/schemas/user.schema";
import UserTable from "@/features/user/components/admin/users/UserTable";

interface SearchParams {
    page?: string;
    limit?: string;
    nombre?: string;
    email?: string;
    telefono?: string;
    numeroDocumento?: string;
    tipoDocumento?: string;
}

interface PageProps {
    searchParams: Promise<SearchParams>;
}

export default async function UsersPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const page = Math.max(1, Number(params.page ?? 1));
    const limit = Math.max(1, Number(params.limit ?? 25));
    const nombre = params.nombre?.trim() || undefined;
    const email = params.email?.trim() || undefined;
    const telefono = params.telefono?.trim() || undefined;
    const numeroDocumento = params.numeroDocumento?.trim() || undefined;

    // La búsqueda de la API v3 es un texto libre: se usa el primer criterio informado
    const { token } = await verifySession();
    const { users, totalUsers, totalPages } = await userService.list(
        {
            page,
            limit,
            search: nombre ?? email ?? telefono ?? numeroDocumento,
        },
        token
    );

    return (
        <AdminListPage
            title="Usuarios"
            description="Clientes y personal con acceso a la tienda y al panel."
            count={totalUsers}
            breadcrumbCurrent="Usuarios"
            actions={<NuevoClienteModal />}
            filters={
                <AdminFilters
                    fields={[
                        { kind: "search", param: "nombre", placeholder: "Buscar por nombre", initial: params.nombre },
                        { kind: "search", param: "email", placeholder: "Buscar por correo", initial: params.email },
                        {
                            kind: "select",
                            param: "tipoDocumento",
                            label: "Documento",
                            allLabel: "Todos los documentos",
                            options: TipoDocumentoSchema.options.map((t) => ({ value: t, label: t })),
                            initial: params.tipoDocumento,
                        },
                    ]}
                />
            }
            pagination={
                <AdminPaginationFooter
                    shown={users.length}
                    total={totalUsers}
                    noun="usuarios"
                    currentPage={page}
                    totalPages={totalPages}
                    limit={limit}
                    pathname="/admin/users"
                />
            }
        >
            <UserTable users={users} />
        </AdminListPage>
    );
}
