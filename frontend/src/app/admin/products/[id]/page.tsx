import { getProduct } from "@/features/product/services/product-catalog.service";
import { getCategories } from "@/features/category/services/category-v3.service";
import { getActiveBrands } from "@/features/brand/services/brands";
import { linesService } from "@/features/line/services/lines.service"; // <--- 1. Importar servicio

import EditProductForm from "@/features/product/components/admin/products/form/EditProductForm";
import DeleteProductButton from "@/features/product/components/admin/products/actions/DeleteProductButton";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import Link from "next/link";
import { IoDuplicate } from "react-icons/io5";
import { getActiveCollections } from "@/features/collection/services/collection-service";


type Params = Promise<{
    id: string;
}>;

export default async function ProductDetailsPage({ params }: { params: Params }) {
    const { id } = await params;

    const [product, categorias, brands, lines, collections] = await Promise.all([
        getProduct(id),
        getCategories(),
        getActiveBrands(),
        linesService.getAllActive(),
        getActiveCollections(),
    ]);

    if (!product) {
        return (
            <AdminPageWrapper
                title="Producto no encontrado"
                breadcrumbItems={[{ label: "Catálogo", href: "/admin/products" }]}
                breadcrumbCurrent="Producto"
                showBackButton={false}
            >
                <div className="flex flex-col items-center gap-4 py-12">
                <Link
                    href="/admin/products"
                    className="rounded-md bg-brand-primary px-4 py-2 text-sm font-semibold text-text-inverse hover:bg-brand-primary-light"
                >
                    Volver a productos
                </Link>
                </div>
            </AdminPageWrapper>
        );
    }

    return (
        <AdminPageWrapper
            title={`Editar: ${product.nombre}`}
            actions={
                <div className="flex gap-2">
                    <Link
                        href={`/admin/products/new?duplicate=${product._id}`}
                        className="hover:bg-surface-tertiary px-4 py-2 rounded flex items-center gap-1"
                    >
                        <IoDuplicate />
                        Duplicar
                    </Link>
                    <DeleteProductButton productId={product._id} />
                </div>
            }
        >
            <EditProductForm
                product={product}
                categorias={categorias}
                brands={brands}
                lines={lines}
                allCollections={collections}
            />
        </AdminPageWrapper>
    );
}