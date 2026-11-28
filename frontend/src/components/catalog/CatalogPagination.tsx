// File: frontend/components/catalog/CatalogPagination.tsx
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Tamaño de página del catálogo (mismo valor por defecto que el backend). */
export const CATALOG_PAGE_SIZE = 24;

interface Props {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  /** Productos mostrados en esta página (para el rango "1–24 de 70"). */
  shown: number;
  siblingCount?: number;
}

const ELLIPSIS = "...";

/** Números de página con elipsis: siempre muestra la primera, la última y la vecindad de la actual. */
function pageList(current: number, total: number, siblings: number): (number | typeof ELLIPSIS)[] {
  const windowSize = siblings * 2 + 5; // primera + última + actual + 2 huecos
  if (total <= windowSize) return Array.from({ length: total }, (_, i) => i + 1);

  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, total);
  const showLeft = left > 2;
  const showRight = right < total - 1;

  if (!showLeft && showRight) {
    return [...Array.from({ length: 3 + siblings * 2 }, (_, i) => i + 1), ELLIPSIS, total];
  }
  if (showLeft && !showRight) {
    const start = total - (2 + siblings * 2);
    return [1, ELLIPSIS, ...Array.from({ length: total - start + 1 }, (_, i) => start + i)];
  }
  return [1, ELLIPSIS, ...Array.from({ length: right - left + 1 }, (_, i) => left + i), ELLIPSIS, total];
}

export default function CatalogPagination({ currentPage, totalPages, totalItems, shown, siblingCount = 1 }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  const hrefFor = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (page <= 1) params.delete("page");
    else params.set("page", String(page));
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const start = (currentPage - 1) * CATALOG_PAGE_SIZE + 1;
  const end = start + Math.max(shown, 0) - 1;

  return (
    <nav aria-label="Paginación del catálogo" className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
      <p className="text-xs text-text-tertiary tabular-nums">
        Mostrando <span className="font-medium text-text-primary">{start}–{end}</span> de{" "}
        <span className="font-medium text-text-primary">{totalItems}</span> productos
      </p>

      <ul className="flex items-center gap-1.5">
        <li>
          <NavButton href={currentPage > 1 ? hrefFor(currentPage - 1) : undefined} label="Página anterior">
            <ChevronLeft className="size-4" />
            <span className="hidden sm:inline">Anterior</span>
          </NavButton>
        </li>

        {pageList(currentPage, totalPages, siblingCount).map((p, i) =>
          p === ELLIPSIS ? (
            <li key={`e-${i}`} aria-hidden="true" className="flex h-9 w-7 items-center justify-center text-sm text-text-tertiary">
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={hrefFor(p)}
                prefetch={false}
                aria-current={p === currentPage ? "page" : undefined}
                aria-label={`Página ${p}`}
                className={cn(
                  "flex h-9 min-w-9 items-center justify-center rounded-md border px-2 text-sm tabular-nums transition-colors outline-none focus-visible:ring-1 focus-visible:ring-text-primary",
                  p === currentPage
                    ? "pointer-events-none border-text-primary bg-text-primary font-medium text-text-inverse"
                    : "border-border-primary text-text-secondary hover:border-text-primary hover:text-text-primary",
                )}
              >
                {p}
              </Link>
            </li>
          ),
        )}

        <li>
          <NavButton href={currentPage < totalPages ? hrefFor(currentPage + 1) : undefined} label="Página siguiente">
            <span className="hidden sm:inline">Siguiente</span>
            <ChevronRight className="size-4" />
          </NavButton>
        </li>
      </ul>
    </nav>
  );
}

/** Anterior / siguiente: enlace si hay destino, deshabilitado si no. */
function NavButton({ href, label, children }: { href?: string; label: string; children: ReactNode }) {
  const base = "flex h-9 items-center gap-1 rounded-md border px-2.5 text-sm transition-colors outline-none focus-visible:ring-1 focus-visible:ring-text-primary";

  if (!href) {
    return (
      <span aria-label={label} aria-disabled="true" className={cn(base, "cursor-not-allowed border-transparent text-text-disabled")}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} prefetch={false} aria-label={label} className={cn(base, "border-border-primary text-text-secondary hover:border-text-primary hover:text-text-primary")}>
      {children}
    </Link>
  );
}
