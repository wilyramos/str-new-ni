import { notFound } from "next/navigation";
import { getCatalogDataOffers } from "@/features/product/services/product-catalog.service";
import CatalogLayout from "@/components/catalog/CatalogLayout";
import type { Metadata } from "next";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";


// Props para Next.js 15
type Props = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// --- SEO Dinámico para Ofertas ---
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
    const storeName = (await getStoreSettings()).identity.storeName;

    const resolvedSearchParams = await searchParams;
    console.log("Search params en metadata de ofertas: ", resolvedSearchParams);

    return {
        title: "Ofertas y Liquidación",
        description: `Aprovecha descuentos exclusivos en prendas y accesorios de moda. Precios rebajados por tiempo limitado en ${storeName}.`,
        alternates: {
            canonical: `${process.env.NEXT_PUBLIC_BASE_URL}/ofertas`,
        },
        openGraph: {
            title: `Ofertas Exclusivas | ${storeName}`,
            description: "Moda premium a precios de oportunidad.",
            url: `${process.env.NEXT_PUBLIC_BASE_URL}/ofertas`,
            type: "website",
        }
    };
}


export default async function OffersPage({ searchParams }: Props) {
    const resolvedSearchParams = await searchParams;
    const data = await getCatalogDataOffers(resolvedSearchParams);

    if (!data) return notFound();

    const offersContext = {
        ...data.context,
        categoryName: "Ofertas",
        searchQuery: null 
    };

    return (
        <CatalogLayout
                products={data.products}
                filters={data.filters}
                pagination={data.pagination}
                context={offersContext}
                isFallback={data.isFallback}
                title="Ofertas"
                subtitle="Descuentos en una selección de piezas, por tiempo limitado."
                breadcrumbs={[]}
            />
    );
}