import ResumenCarrito from "@/features/checkout/components/cart/ResumenCarrito";
import { getDestacadosProducts } from "@/features/product/services/product-catalog.service";
import ProductGridMini from "@/features/product/components/product/ProductGridMini";
import { H2 } from "@/components/ui/typography";
import PageContainer from "@/components/layout/PageContainer";
import PageHeader from "@/components/layout/PageHeader";

export default async function CarritoPage() {
    const [destacadosData] = await Promise.all([getDestacadosProducts()]);
    const sugerencias = destacadosData?.products || [];

    return (
        <PageContainer>
            <PageHeader title="Carrito" />
            <section>
                <ResumenCarrito />
            </section>

            {sugerencias.length > 0 && (
                <section className="mt-16 pt-10 border-t border-border-primary/80 flex flex-col gap-6">
                    <H2>Te puede interesar</H2>
                    <ProductGridMini products={sugerencias.slice(0, 4)} />
                </section>
            )}
        </PageContainer>
    );
}