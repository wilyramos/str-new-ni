// File: frontend/components/favorites/FavoritesView.tsx
"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { Heart, ArrowRight, ShoppingBag } from "lucide-react";
import { useFavoriteStore } from "@/store/favoriteStore";
import { productService } from "@/features/product/services/product-v3.service";
import ProductCard from "@/features/product/components/product/ProductCard";
import { H1, P } from "@/components/ui/typography";
import { FavoritesGridSkeleton } from "@/components/favorites/FavoritesSkeleton";
import type { Product } from "@/features/product/schemas/product.schema";
import PageContainer from "@/components/layout/PageContainer";
import PageHeader from "@/components/layout/PageHeader";

export default function FavoritesView() {
  const favorites = useFavoriteStore((state) => state.favorites);
  const [products, setProducts] = useState<Product[]>([]);
  const [isPending, startTransition] = useTransition();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    let isMounted = true;

    if (favorites.length === 0) {
      setProducts([]);
      return;
    }

    startTransition(async () => {
      try {
        const data = await productService.getByIds(favorites);
        if (isMounted) {
          // Conservar únicamente los elementos que sigan existiendo en el store
          setProducts(data.filter((p) => favorites.includes(p._id)));
        }
      } catch (error) {
        console.error("Error al sincronizar favoritos:", error);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [favorites, isHydrated]);

  if (!isHydrated || (isPending && products.length === 0 && favorites.length > 0)) {
    return <FavoritesGridSkeleton />;
  }

  // Estado vacío: Apple Card Centrada
  if (favorites.length === 0 || products.length === 0) {
    return (
      <main className="container mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-4 py-16">
        <div className="relative mx-auto flex w-full max-w-md flex-col items-center rounded-radius-xl border border-border-primary/70 bg-surface-primary p-8 text-center transition-all duration-normal md:p-10">
          <div className="relative mb-5 flex size-16 items-center justify-center rounded-full bg-brand-secondary">
            <Heart className="size-7 stroke-[1.75] text-text-tertiary" />
          </div>

          <H1 className="text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">
            Tu lista está vacía
          </H1>

          <P className="mt-2 text-xs leading-relaxed text-text-secondary sm:text-sm">
            Guarda las prendas y accesorios que más te interesen tocando el ícono de corazón para revisarlos cuando quieras.
          </P>

          <div className="mt-7 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
            <Link
              href="/catalogo"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand-primary px-6 text-xs font-semibold text-text-inverse transition-all duration-fast hover:bg-brand-primary-light active:scale-98"
            >
              <span>Explorar catálogo</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title="Favoritos"
        subtitle={`${products.length} ${products.length === 1 ? "artículo guardado" : "artículos guardados"}`}
        actions={

        <Link
          href="/catalogo"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary transition-colors duration-fast hover:text-brand-primary"
        >
          <ShoppingBag className="size-3.5" />
          <span>Seguir comprando</span>
        </Link>
        }
      />

      {/* Rejilla de productos (misma que el catálogo) */}
      <section
        aria-label="Lista de productos favoritos"
        className="grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 md:gap-x-5 xl:grid-cols-4"
      >
        {products.map((product) => (
          <article key={product._id} className="h-full">
            <ProductCard product={product} />
          </article>
        ))}
      </section>
    </PageContainer>
  );
}