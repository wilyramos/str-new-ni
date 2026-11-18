import { getProductsByAdmin } from "@/features/product/services/product-catalog.service";
import ProductsTablePOS from "@/features/pos/components/pos/products/ProductsTablePOS";
import Pagination from "@/components/ui/pagination";
import ProductSearchInput from "@/features/product/components/product/ProductSearchInput";

type SearchParams = Promise<{
    page?: string;
    limit?: string;
    query?: string;
}>;

export default async function pageProductosPOS({ searchParams }: { searchParams: SearchParams }) {

    const params = await searchParams;
    const currentPage = params.page ? parseInt(params.page, 10) : 1;
    const itemsPerPage = params.limit ? parseInt(params.limit, 10) : 10;

    // Fetch products data using the provided parameters
    const productsData = await getProductsByAdmin({
        page: currentPage,
        limit: itemsPerPage,
        query: params.query,
    });

    return (
        <>
            <ProductSearchInput />
            <ProductsTablePOS products={productsData} />
            <div className="pt-2">
                <Pagination
                    currentPage={currentPage}
                    totalPages={productsData?.totalPages ?? 1}
                    limit={itemsPerPage}
                    pathname="/pos/productos"
                />
            </div>
        </>
    )
}