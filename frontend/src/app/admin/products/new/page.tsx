import CreateProductForm from "@/features/product/components/admin/products/form/CreateProductForm";
import { getCategories } from "@/features/category/services/category-v3.service";
import { getActiveBrands } from "@/features/brand/services/brands";
import { linesService } from "@/features/line/services/lines.service"; // Importamos el servicio
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import { getProduct } from "@/features/product/services/product-catalog.service";
import { getActiveCollections } from "@/features/collection/services/collection-service";


type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function NewProductPage({ searchParams }: { searchParams: SearchParams }) {


    // 
    const params = await searchParams;
    const duplicateId = params.duplicate;


    // Parallel Data Fetching
    const [categorias, brands, lines, duplicateProduct, collections] = await Promise.all([
        getCategories(),
        getActiveBrands(),
        linesService.getAllActive(), // Obtenemos líneas activas
        duplicateId ? getProduct(duplicateId as string) : Promise.resolve(null), // Si hay ID de duplicado, obtenemos ese producto
        getActiveCollections(),

    ]);


    const initialData = duplicateProduct ? {
        ...duplicateProduct,
        _id: "", // Aseguramos que el ID no se duplique
        nombre: `${duplicateProduct.nombre} (Copia)`, // Modificamos el nombre para diferenciarlo
    } : undefined;

    return (
        <AdminPageWrapper
            title="Nuevo producto"
            actions={<>{/* Botones opcionales */}</>}
        >
            <CreateProductForm
                categorias={categorias}
                brands={brands}
                lines={lines} // Pasamos las líneas
                initialData={initialData} // Pasamos los datos iniciales para duplicar
                allCollections={collections} // Pasamos las colecciones para asignar al producto
            />
        </AdminPageWrapper>
    );
}