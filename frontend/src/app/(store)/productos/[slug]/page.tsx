// File: frontend/app/(store)/productos/[slug]/page.tsx
import { GetProductsBySlug } from '@/features/product/services/product-catalog.service';
import ProductPageServer from '@/features/product/components/product/ProductPageServer';
import { Suspense } from 'react';
import type { Metadata } from "next";
import { notFound } from 'next/navigation';
import ProductJsonLd from '@/components/seo/ProductJsonLd';
import ProductSkeleton from '@/features/product/components/product/skeletons/ProductSkeleton';
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import { categoryOf } from "@/features/product/schemas/product.schema";
import { PAGE_CONTAINER } from "@/components/layout/PageContainer";
import { cn } from "@/lib/utils";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const storeName = (await getStoreSettings()).identity.storeName;
  const { slug } = await params;
  const product = await GetProductsBySlug(slug);

  if (!product) {
    return {
      title: "Producto no encontrado",
      robots: { index: false, follow: true },
    };
  }

  const categoryName = categoryOf(product)?.nombre || 'General';
  const image = product.imagenes?.[0] || '/images/og-main.jpg'; 
  const url = `/productos/${product.slug}`;

  const title = product.metaTitle?.trim() || product.nombre;
  const description =
    product.metaDescription?.trim() || 
    (product.descripcion
      ? product.descripcion.replace(/<[^>]+>/g, '').slice(0, 160).trim()
      : `Compra ${product.nombre} en ${storeName}. Calidad y diseño con garantía oficial.`);

  const productTags = product.tags ?? [];
  const keywords = [
    product.nombre,
    categoryName,
    ...productTags,
    storeName,
    'Cañete',
  ].filter(Boolean);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${title} | ${storeName}`,
      description,
      url,
      siteName: storeName,
      type: 'website',
      images: [
        {
          url: image,
          alt: product.nombre,
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${storeName}`,
      description,
      images: [image],
    },
    other: {
      "product:category": categoryName,
      "product:availability": (product.stock ?? 0) > 0 ? "in stock" : "out of stock",
      "product:price:amount": product.precio ? product.precio.toFixed(2) : "0.00",
      "product:price:currency": "PEN",
    },
  };
}

export default async function PageProduct({ params }: Props) {
  const { slug } = await params;
  const [producto, settings] = await Promise.all([GetProductsBySlug(slug), getStoreSettings()]);

  if (!producto) {
    notFound();
  }

  return (
    // Se elimina el <main max-w-screen... px-4> para evitar doble anidación.
    // El layout padre ya provee los límites y paddings.
    <div className={cn(PAGE_CONTAINER, "pb-16 md:pb-20")}>
      <ProductJsonLd producto={producto} settings={settings} />
      <Suspense fallback={<ProductSkeleton />}>
        <ProductPageServer producto={producto} />
      </Suspense>
    </div>
  );
}