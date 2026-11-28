// app/admin/brands/page.tsx
import { getBrands } from "@/features/brand/services/brands";
import { Button } from "@/components/ui/button";
import BrandTable from "@/features/brand/components/admin/brands/BrandTable";
import NewBrandDialog from "@/features/brand/components/admin/brands/NewBrandDialog";
import AdminListPage from "@/components/admin/ui/page/AdminListPage";

export default async function BrandsPage() {
    const brands = await getBrands();

    return (
        <AdminListPage
            title="Marcas"
            description="Fabricantes y marcas que aparecen en el catálogo y los filtros."
            count={brands.length}
            breadcrumbItems={[{ label: "Catálogo", href: "/admin/products" }]}
            breadcrumbCurrent="Marcas"
            actions={
                <NewBrandDialog
                    trigger={<Button size="sm">Nueva marca</Button>}
                />
            }
        >
            <BrandTable brands={brands} />
        </AdminListPage>
    );
}
