import { notFound } from "next/navigation";
import { getCatalogDataNewArrivals } from "@/features/product/services/product-catalog.service";
import CatalogLayout from "@/components/catalog/CatalogLayout";
import type { Metadata } from "next";

type Props = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {

    console.log("Generando metadata para Novedades con searchParams:", await searchParams);
    return {
        title: "Novedades",
        description: "Lo último en moda premium.",
    };
}

export default async function NewsPage({ searchParams }: Props) {
    const resolvedSearchParams = await searchParams;
    const data = await getCatalogDataNewArrivals(resolvedSearchParams);

    if (!data) return notFound();

    return (
        <CatalogLayout
                products={data.products}
                filters={data.filters}
                pagination={data.pagination}
                context={{ ...data.context, categoryName: "Novedades" }}
                isFallback={data.isFallback}
                title="Novedades"
                subtitle="Las últimas prendas y accesorios que han llegado a la tienda."
                breadcrumbs={[]}
            />
    );
}