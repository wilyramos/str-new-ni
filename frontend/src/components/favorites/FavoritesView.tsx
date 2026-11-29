// File: frontend/components/favorites/FavoritesView.tsx
"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import EmptyState from "@/components/shared/EmptyState";
import { useFavoriteStore } from "@/store/favoriteStore";
import { productService } from "@/features/product/services/product-v3.service";
import ProductCard from "@/features/product/components/product/ProductCard";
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
      <main className="flex min-h-[70vh] items-center justify-center">
        <EmptyState
          icon={Heart}
          title="Tu lista está vacía"
          description="Guarda las prendas y accesorios que más te interesen tocando el ícono de corazón para revisarlos cuando quieras."
          action={{ label: "Explorar catálogo", href: "/catalogo" }}
        />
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