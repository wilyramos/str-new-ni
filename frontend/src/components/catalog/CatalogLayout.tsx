"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import type { CatalogResponse } from "@/features/product/schemas/product.schema";
import CatalogHeader, { TitlePart } from "./CatalogHeader";
import CatalogSidebar from "./CatalogSidebar";
import CatalogMobileFilters from "./CatalogMobileFilters";
import CatalogGrid from "./CatalogGrid";
import CatalogPagination from "./CatalogPagination";
import CatalogMobileSort from "./CatalogMobileSort";
import { PAGE_CONTAINER } from "@/components/layout/PageContainer";

interface CatalogLayoutProps {
  products: CatalogResponse['products'];
  filters: CatalogResponse['filters'];
  pagination: CatalogResponse['pagination'];
  context: CatalogResponse['context'];
  isFallback: boolean;
  /** Título fijo (p. ej. "Novedades"); por defecto se deduce de la categoría, marca o búsqueda. */
  title?: string;
  subtitle?: string;
  /** Migas intermedias (sin "Inicio" ni la página actual). */
  breadcrumbs?: { label: string; href: string }[];
}

export default function CatalogLayout({
  products,
  filters,
  pagination,
  context,
  isFallback,
  title,
  subtitle,
  breadcrumbs: breadcrumbsOverride,
}: CatalogLayoutProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY <= 30) {
        setIsVisible(true);
      } else {
        if (currentScrollY > lastScrollY && currentScrollY > 150) {
          setIsVisible(false);
        } else {
          setIsVisible(true);
        }
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const getTitle = (): TitlePart[] => {
    if (title) return [{ text: title }];
    if (context.searchQuery) {
      return [
        { text: "Resultados para" },
        { text: `"${context.searchQuery}"`, italic: true },
      ];
    }
    const parts: TitlePart[] = [];
    if (context.categoryName) parts.push({ text: context.categoryName });
    if (context.brandName) parts.push({ text: context.brandName, italic: true });
    if (context.lineName) parts.push({ text: context.lineName, italic: true });
    return parts.length > 0 ? parts : [{ text: "Catálogo" }];
  };

  // Migas: Catálogo / <categoría, marca o línea> (la última es la página actual).
  const contextLabels = [context.categoryName, context.brandName, context.lineName].filter(Boolean) as string[];
  const breadcrumbs = breadcrumbsOverride
    ? [...breadcrumbsOverride, { label: getTitle().map((p) => p.text).join(" "), href: "#" }]
    : [
        { label: "Catálogo", href: "/catalogo" },
        ...contextLabels.map((label) => ({ label, href: "#" })),
      ];

  return (
    <section className={cn(PAGE_CONTAINER, "pb-16 md:pb-20")}>
      <div>
        <CatalogHeader
          title={getTitle()}
          totalProducts={pagination.totalItems}
          subtitle={subtitle}
          breadcrumbs={breadcrumbs}
        />
      </div>

      <div className="relative flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-10">
        <aside className="hidden lg:col-span-3 lg:block xl:col-span-2">
          <div className="sticky top-28">
            <CatalogSidebar filters={filters} />
          </div>
        </aside>

        <main className="flex flex-col lg:col-span-9 xl:col-span-10">
          {/* Barra de Filtros Mobile Inteligente */}
          <div
            className={cn(
              "sticky z-10 flex items-center justify-between border-b border-border-primary/60 bg-surface-primary/95 py-2.5 backdrop-blur-md transition-all duration-300 ease-in-out lg:hidden",
              isVisible ? "top-14 translate-y-0 opacity-100" : "top-0 -translate-y-full opacity-0 pointer-events-none"
            )}
          >
            <CatalogMobileFilters filters={filters} />
            <CatalogMobileSort />
          </div>

          <div className="pt-3 lg:pt-0">
            <CatalogGrid products={products} isFallback={isFallback} />
          </div>

          {!isFallback && pagination.totalPages > 1 && (
            <div className="mt-14 border-t border-border-primary py-6">
              <CatalogPagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                shown={products.length}
              />
            </div>
          )}
        </main>
      </div>
    </section>
  );
}