// File: frontend/app/admin/users/page.tsx

import { verifySession } from "@/auth/dal";
import { userService } from "@/features/user/services/user-v3.service";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import NuevoClienteModal from "@/features/user/components/admin/users/NuevoClienteModal";
import UserFilters from "@/features/user/components/admin/users/UserFilters";
import UserTable from "@/features/user/components/admin/users/UserTable";
import Pagination from "@/components/ui/pagination";
import { Muted } from "@/components/ui/typography";

interface SearchParams {
    page?: string;
    limit?: string;
    nombre?: string;
    email?: string;
    telefono?: string;
    numeroDocumento?: string;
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
        <AdminPageWrapper
            title="Gestión de Usuarios"
            breadcrumbItems={[{ label: "Dashboard", href: "/admin" }]}
            breadcrumbCurrent="Usuarios"
            showBackButton={false}
            actions={<NuevoClienteModal />}
        >
            <div className="space-y-5">
                <UserFilters
                    filters={{
                        nombre: params.nombre,
                        email: params.email,
                        telefono: params.telefono,
                        numeroDocumento: params.numeroDocumento,
                    }}
                />

                <UserTable users={users} />

                {totalUsers > 0 && (
                    <div className="flex flex-col items-center gap-3 pt-4">
                        <Muted className="uppercase tracking-wider font-bold">
                            Mostrando {users.length} de {totalUsers} usuarios activos
                        </Muted>
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            limit={limit}
                            pathname="/admin/users"
                        />
                    </div>
                )}
            </div>
        </AdminPageWrapper>
    );
}