import { Suspense } from "react";
import { LinesClient } from "./components/lines-client";
import { linesService } from "@/features/line/services/lines.service";
import { getBrands } from "@/features/brand/services/brands";
import { getAllSubcategories } from "@/features/category/services/category-v3.service";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";

// 1. Componente asíncrono secundario que maneja la carga con cookies
async function LinesDataWrapper() {
    const [linesData, brandsData, categoriesData] = await Promise.all([
        linesService.getAll().catch((err) => {
            console.error("Error fetching lines:", err);
            return [];
        }),
        getBrands().catch((err) => {
            console.error("Error fetching brands:", err);
            return [];
        }),
        getAllSubcategories().catch((err) => {
            console.error("Error fetching categories:", err);
            return [];
        }),
    ]);

    return (
        <LinesClient
            initialData={linesData}
            brands={brandsData}
            categories={categoriesData}
        />
    );
}

// 2. Página: el encabezado se muestra al instante; solo el contenido espera los datos
export default function LinesPage() {
    return (
        <AdminPageWrapper
            title="Líneas de producto"
            description="Gestiona las líneas o familias de productos."
            breadcrumbItems={[{ label: "Catálogo", href: "/admin/products" }]}
            breadcrumbCurrent="Líneas"
            showBackButton={false}
        >
            <Suspense fallback={<LinesSkeleton />}>
                <LinesDataWrapper />
            </Suspense>
        </AdminPageWrapper>
    );
}

// 3. Fallback visual para mostrar mientras se leen los datos
function LinesSkeleton() {
    return (
        <div className="space-y-4 animate-pulse">
            <div className="h-8 w-1/4 rounded bg-surface-tertiary"></div>
            <div className="h-64 rounded bg-surface-secondary"></div>
        </div>
    );
}
