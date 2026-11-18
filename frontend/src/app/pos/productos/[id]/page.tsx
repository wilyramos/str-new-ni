import { getProduct } from "@/features/product/services/product-catalog.service";
import { getCategories } from "@/features/category/services/category-v3.service";
import EditProductForm from "@/features/product/components/admin/products/form/EditProductForm";
import DeleteProductButton from "@/features/product/components/admin/products/actions/DeleteProductButton";
import Link from "next/link";
import BackButton from "@/components/shared/BackButton";
import { getBrands } from "@/features/brand/services/brands";
import { linesService } from "@/features/line/services/lines.service";
// import EditStatusProductButton from "@/components/admin/products/actions/EditStatusProductButton";

type Params = Promise<{
    id: string;
}>;

export default async function ProductDetailsPage({ params }: { params: Params }) {

    const { id } = await params;
    const categorias = await getCategories();
    const product = await getProduct(id);
    const brands = await getBrands();
    const lines = await linesService.getAll();

    if (!product) {
        return (
            <div className="p-6 flex flex-col items-center gap-4">
                <h1 className="text-xl text-text-tertiary">Producto no encontrado</h1>
                <Link
                    href="/admin/products"
                    className="bg-surface-inverse hover:bg-brand-primary text-white px-4 py-2 rounded"
                >
                    Volver a productos
                </Link>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-center border-b pb-4 gap-2">
                <h1 className="text-xl font-semibold text-text-secondary">{product.nombre}</h1>
                <div className="flex gap-2">
                    <BackButton />
                    <DeleteProductButton productId={product._id} />
                    {/* <EditStatusProductButton productId={product._id} isActive={product.isActive} /> */}
                </div>
            </div>

            <EditProductForm product={product} categorias={categorias} brands={brands} lines={lines} allCollections={[]} />
        </div>
    );
}
