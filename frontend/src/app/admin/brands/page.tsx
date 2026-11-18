// app/admin/brands/page.tsx
import { getBrands } from "@/features/brand/services/brands";
import { Button } from "@/components/ui/button";
import BrandTable from "@/features/brand/components/admin/brands/BrandTable";
import NewBrandDialog from "@/features/brand/components/admin/brands/NewBrandDialog";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";

export default async function BrandsPage() {
    const brands = await getBrands();

    return (
        <AdminPageWrapper
            title="Marcas"
            showBackButton={false}
            actions={
                <NewBrandDialog
                    trigger={<Button>+ Nueva Marca</Button>}
                />
            }
        >
            <BrandTable brands={brands} />
        </AdminPageWrapper>
    );
}
