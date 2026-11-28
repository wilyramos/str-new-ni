// File: frontend/app/(store)/productos/[slug]/ProductPageServer.tsx
import ProductDetails from '@/features/product/components/product/ProductDetails';
import ProductosRelated from '@/features/product/components/product/ProductosRelated';
import Breadcrumbs from '@/components/ui/breadcrumbs';
import RecentlyViewedSection from '@/features/recently-viewed/components/RecentlyViewedSection';
import TrackProductView from '@/features/recently-viewed/components/TrackProductView';
import type { ProductWithCategory } from "@/features/product/schemas/product.schema";
import { routes } from "@/lib/routes";
import { discountService } from '@/features/discount/services/discount-service';
import { categoryOf } from "@/features/product/schemas/product.schema";

type Props = {
  producto: ProductWithCategory;
};

export default async function ProductPageServer({ producto }: Props) {
  if (!producto) return null;

  const automaticDiscounts = await discountService.getAutomaticDiscountsForProduct(producto._id);
  const breadcrumbSegments = [
    { label: "Catálogo", href: routes.catalog() },
  ];

  if (producto.categoria && typeof producto.categoria === 'object') {
    breadcrumbSegments.push({
      label: producto.categoria.nombre,
      href: routes.catalog({ category: producto.categoria.slug }),
    });
  }

  if (producto.brand && typeof producto.brand === 'object') {
    breadcrumbSegments.push({
      label: producto.brand.nombre,
      href: routes.catalog({
        category: categoryOf(producto)?.slug,
        brand: producto.brand.slug,
      }),
    });
  }

  if (producto.line && typeof producto.line === 'object') {
    breadcrumbSegments.push({
      label: producto.line.nombre,
      href: routes.catalog({
        category: categoryOf(producto)?.slug,
        brand: producto.brand ? producto.brand.slug : undefined,
        line: producto.line.slug,
      }),
    });
  }

  return (
    <>
      <h1 className="sr-only">
        {producto.nombre} - ERENI
      </h1>

      <div className="w-full">
        <Breadcrumbs items={breadcrumbSegments} current={producto.nombre} className="pb-6 pt-6" />

        <ProductDetails
          producto={producto}
          automaticDiscounts={automaticDiscounts}
        />

        <section aria-label="Productos relacionados" className="w-full pt-16">
          <ProductosRelated slug={producto.slug} />
        </section>

        <TrackProductView product={producto} />
        <section aria-label="Productos vistos recientemente" className="w-full pt-16">
          <RecentlyViewedSection currentSlug={producto.slug} />
        </section>
      </div>
    </>
  );
}