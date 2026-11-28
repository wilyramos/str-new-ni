import { getAdminSections } from "@/features/section/services/section-service";
import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import AdminPaginationFooter from "@/components/admin/ui/page/AdminPaginationFooter";
import AdminFilters from "@/components/admin/ui/filters/AdminFilters";
import { SECTION_TYPE_LABELS } from "@/features/section/schemas/section.schema";
import SectionTableList from "@/components/admin/sections/SectionTableList";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { SectionType } from "@/features/section/schemas/section.schema";

interface SearchParams {
    page?: string;
    limit?: string;
    type?: string;
    isActive?: string;
}

interface PageProps {
    searchParams: Promise<SearchParams>;
}

export default async function AdminSectionsPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const page = Math.max(1, Number(params.page ?? 1));
    const limit = Math.max(1, Number(params.limit ?? 10));
    const typeFilter = params.type?.trim() as SectionType | undefined;

    const res = await getAdminSections(page, limit);

    const sections = res?.data || [];
    const total = Number(res?.meta?.total ?? 0);
    const pages = Math.max(1, Number(res?.meta?.pages ?? 1));

    return (
        <AdminListPage
            title="Secciones del inicio"
            description="Bloques que componen la página de inicio de la tienda, en orden de aparición."
            count={total}
            breadcrumbCurrent="Secciones"
            actions={
                <Button asChild size="sm">
                    <Link href="/admin/sections/new">
                        <Plus />
                        Nueva sección
                    </Link>
                </Button>
            }
            filters={
                <AdminFilters
                    fields={[
                        {
                            kind: "select",
                            param: "type",
                            label: "Tipo",
                            allLabel: "Todos los tipos",
                            initial: typeFilter,
                            options: Object.entries(SECTION_TYPE_LABELS).map(([value, label]) => ({ value, label })),
                        },
                        {
                            kind: "select",
                            param: "isActive",
                            label: "Estado",
                            allLabel: "Todos los estados",
                            initial: params.isActive,
                            options: [
                                { value: "true", label: "Activas" },
                                { value: "false", label: "Inactivas" },
                            ],
                        },
                    ]}
                />
            }
            pagination={
                <AdminPaginationFooter
                    shown={sections.length}
                    total={total}
                    noun="secciones"
                    currentPage={page}
                    totalPages={pages}
                    limit={limit}
                    pathname="/admin/sections"
                />
            }
        >
            <SectionTableList initialSections={sections} />
        </AdminListPage>
    );
}
