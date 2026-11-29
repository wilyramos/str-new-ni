// File: frontend/app/admin/products/page.tsx

import { getProductsByAdmin } from "@/features/product/services/product-catalog.service";
import { getAllSubcategories } from "@/features/category/services/category-v3.service";
import { getBrands } from "@/features/brand/services/brands";

import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import AddProductButton from "@/features/product/components/admin/products/list/AddProductButton";
import { ExportProductsButton, ImportProductsButton } from "@/features/product/components/admin/products/list/ProductsCsvActions";
import AdminFilters from "@/components/admin/ui/filters/AdminFilters";
import ProductsTable from "@/features/product/components/admin/products/list/ProductsTable";
import PaginationBanner from "@/components/shared/PaginationBanner";

/**
 * SearchParams interface - Define todos los parámetros de búsqueda posibles
 */
interface SearchParams {
    page?: string;
    limit?: string;
    nombre?: string;
    sku?: string;
    barcode?: string;
    sort?: string;
    brand?: string;
    isActive?: string;
    category?: string;
}

interface PageProps {
    searchParams: Promise<SearchParams>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
    const params = await searchParams;


    // Validar page y limit
    const page = Math.max(1, Number(params.page ?? 1));
    const limit = Math.max(1, Math.min(Number(params.limit ?? 10), 100));

    // Normalizar strings de búsqueda (trim + undefined si vacío)
    const nombre = params.nombre?.trim() || undefined;
    const sku = params.sku?.trim() || undefined;
    const barcode = params.barcode?.trim() || undefined;
    const brand = params.brand?.trim() || undefined;
    const category = params.category?.trim() || undefined;

    let precioSort: "asc" | "desc" | undefined = undefined;
    let stockSort: "asc" | "desc" | undefined = undefined;

    if (params.sort) {
        const [field, direction] = params.sort.split("-") as [string, "asc" | "desc"];

        if (field === "precio" && ["asc", "desc"].includes(direction)) {
            precioSort = direction;
        } else if (field === "stock" && ["asc", "desc"].includes(direction)) {
            stockSort = direction;
        }
    }

    const isActive =
        params.isActive === "true"
            ? true
            : params.isActive === "false"
                ? false
                : undefined;

    const [productsData, categories, brands] = await Promise.all([
        // Request 1: Productos filtrados
        getProductsByAdmin({
            page,
            limit,
            nombre,
            sku,
            barcode,
            precioSort,
            stockSort,
            brand,
            isActive,
            category,
        }),

        // Request 2: Categorías (para filtros)
        getAllSubcategories(),

        // Request 3: Marcas (para filtros)
        getBrands(),
    ]);

    /**
     * ────────────────────────────────────────────────────────────────
     * 3. CALCULAR VALORES PARA PAGINACIÓN
     * ────────────────────────────────────────────────────────────────
     */
    const totalProducts = productsData?.totalProducts ?? 0;
    const totalPages = productsData?.totalPages ?? 1;
    const productsToShow = productsData?.products ?? [];

    /**
     * ────────────────────────────────────────────────────────────────
     * 4. RENDERIZAR
     * ────────────────────────────────────────────────────────────────
     */
    return (
        <AdminListPage
            title="Productos"
            description="Catálogo completo: precios, stock y estado de publicación."
            count={totalProducts}
            actions={
                <div className="flex items-center gap-2">
                    <ExportProductsButton />
                    <ImportProductsButton />
                    <AddProductButton />
                </div>
            }
            filters={
                <AdminFilters
                    fields={[
                        { kind: "search", param: "nombre", placeholder: "Buscar por nombre", initial: params.nombre },
                        {
                            kind: "select",
                            param: "category",
                            label: "Categoría",
                            allLabel: "Todas las categorías",
                            options: categories.map((c) => ({ value: c._id, label: c.nombre })),
                            initial: params.category,
                        },
                        {
                            kind: "select",
                            param: "brand",
                            label: "Marca",
                            allLabel: "Todas las marcas",
                            options: brands.map((b) => ({ value: b._id, label: b.nombre })),
                            initial: params.brand,
                        },
                        {
                            kind: "select",
                            param: "isActive",
                            label: "Estado",
                            allLabel: "Todos los estados",
                            options: [
                                { value: "true", label: "Activos" },
                                { value: "false", label: "Inactivos" },
                            ],
                            initial: params.isActive,
                        },
                        {
                            kind: "select",
                            param: "sort",
                            label: "Ordenar",
                            allLabel: "Más recientes",
                            options: [
                                { value: "precio-asc", label: "Precio: menor a mayor" },
                                { value: "precio-desc", label: "Precio: mayor a menor" },
                                { value: "stock-asc", label: "Stock: menor a mayor" },
                                { value: "stock-desc", label: "Stock: mayor a menor" },
                            ],
                            initial: params.sort,
                        },
                    ]}
                />
            }
            pagination={
                <PaginationBanner
                    currentPage={page}
                    totalPages={totalPages}
                    limit={limit}
                    totalItems={totalProducts}
                    itemsShown={productsToShow.length}
                    pathname="/admin/products"
                    limitOptions={[10, 25, 50, 100]}
                />
            }
        >
            <ProductsTable products={productsToShow} />
        </AdminListPage>
    );
}