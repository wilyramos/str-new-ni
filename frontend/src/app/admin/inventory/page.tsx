// File: frontend/app/admin/inventory/page.tsx

import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import { inventoryService } from "@/features/inventory/services/inventory-service";
import AdminFilters from "@/components/admin/ui/filters/AdminFilters";
import InventoryLogsDrawer from "@/components/admin/inventory/InventoryLogsDrawer";
import InventoryTable from "@/components/admin/inventory/InventoryTable";
import PaginationBanner from "@/components/shared/PaginationBanner";

interface PageProps {
    searchParams: Promise<{
        page?: string;
        limit?: string;
        filter?: "low" | "out" | "all";
        search?: string;
    }>;
}

export default async function AdminInventoryPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const filter = params.filter || "all";
    const search = params.search || "";

    let inventoryData;
    try {
        inventoryData = await inventoryService.getInventory({
            page,
            limit,
            filter,
            search,
        });
    } catch (error) {
        console.error("Error al cargar inventario:", error);
        inventoryData = {
            data: [],
            meta: { total: 0, page: 1, pages: 1, limit },
        };
    }

    const { data: items, meta } = inventoryData;

    return (
        <AdminListPage
            title="Inventario y stock"
            description="Existencias por producto, alertas de stock bajo y movimientos."
            count={meta.total}
            breadcrumbItems={[{ label: "Productos", href: "/admin/products" }]}
            breadcrumbCurrent="Inventario"
            actions={<InventoryLogsDrawer />}
            filters={
                <AdminFilters
                    fields={[
                        { kind: "search", param: "search", placeholder: "Buscar por nombre, SKU o código de barras…", initial: search },
                        {
                            kind: "select",
                            param: "filter",
                            label: "Stock",
                            allLabel: "Todos",
                            initial: filter === "all" ? undefined : filter,
                            options: [
                                { value: "low", label: "Bajo stock" },
                                { value: "out", label: "Agotados" },
                            ],
                        },
                    ]}
                />
            }
            pagination={
                items.length > 0 ? (
                    <PaginationBanner
                        currentPage={meta.page}
                        totalPages={meta.pages}
                        limit={meta.limit}
                        totalItems={meta.total}
                        itemsShown={items.length}
                        pathname="/admin/inventory"
                    />
                ) : undefined
            }
        >
            <InventoryTable items={items} />
        </AdminListPage>
    );
}
