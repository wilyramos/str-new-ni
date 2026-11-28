// File: frontend/components/catalog/CatalogGrid.tsx
import type { Product } from "@/features/product/schemas/product.schema";
import ProductCard from "@/features/product/components/product/ProductCard";
import Link from "next/link";

interface Props {
  products: Product[];
  isFallback: boolean;
}

const GRID = "grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 md:gap-x-5 xl:grid-cols-4";

export default function CatalogGrid({ products, isFallback }: Props) {
  // Sin coincidencias exactas: se sugieren otros productos.
  if (isFallback) {
    return (
      <div className="space-y-12 py-6">
        <div className="mx-auto max-w-xl py-10 text-center">
          <h2 className="text-xl font-semibold text-text-primary md:text-2xl">No encontramos coincidencias</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Prueba con menos filtros o con un término de búsqueda más general.
          </p>
          <Link
            href="/catalogo"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-button-primary-bg px-8 text-sm font-medium text-button-primary-text transition-colors hover:bg-button-primary-hover"
          >
            Ver todo el catálogo
          </Link>
        </div>

        <div>
          <h3 className="mb-6 text-sm font-semibold text-text-primary">Podría interesarte</h3>
          <div className={GRID}>
            {products.map((product, i) => (
              <ProductCard key={product._id} product={product} priority={i < 4} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center gap-4 text-center">
        <p className="text-base text-text-secondary">No hay productos disponibles en esta selección.</p>
        <Link href="/catalogo" className="text-sm font-medium text-text-primary underline underline-offset-4">
          Ver todo el catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className={GRID}>
      {products.map((product, i) => (
        <ProductCard key={product._id} product={product} priority={i < 4} />
      ))}
    </div>
  );
}
