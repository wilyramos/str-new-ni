"use client";
// Menú de departamentos de escritorio: enlaces en línea y, al pasar el cursor, un panel a todo
// el ancho con subcategorías, tendencias e imagen editorial de la categoría.

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { routes } from "@/lib/routes";
import type { Collection } from "@/features/collection/schemas/collection.schema";
import { CategoryResponse } from "@/features/category/schemas/category.schema";
import { cn } from "@/lib/utils";

interface Props {
  categories: CategoryResponse[];
  collections?: Collection[];
}

const linkBase =
  "relative inline-flex h-11 items-center text-[13px] font-medium text-text-primary transition-colors duration-fast after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:scale-x-0 after:bg-text-primary after:transition-transform after:duration-200 hover:after:scale-x-100 focus-visible:outline-none";

export default function ClientCategoriasDesktop({ categories, collections = [] }: Props) {
  const [activeMenu, setActiveMenu] = React.useState<string | null>(null);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const departments = React.useMemo(() => {
    const children: Record<string, CategoryResponse[]> = {};
    const roots: CategoryResponse[] = [];
    for (const c of categories) {
      const parentId = c.parent && typeof c.parent !== "string" ? c.parent._id : null;
      if (parentId) (children[parentId] ??= []).push(c);
      else roots.push(c);
    }
    return roots.map((cat) => ({ cat, sub: children[cat._id] ?? [] }));
  }, [categories]);

  const open = (key: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setActiveMenu(key), 80);
  };
  const close = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setActiveMenu(null), 120);
  };

  const active = departments.find((d) => d.cat._id === activeMenu);

  return (
    <nav className="flex w-full items-center justify-center gap-7" onMouseLeave={close} aria-label="Departamentos">
      <Link href="/novedades" prefetch={false} className={linkBase} onMouseEnter={() => open("none")}>
        Novedades
      </Link>

      {departments.map(({ cat, sub }) => (
        <Link
          key={cat._id}
          href={routes.catalog({ category: cat.slug })}
          prefetch={false}
          onMouseEnter={() => open(sub.length ? cat._id : "none")}
          onFocus={() => sub.length && setActiveMenu(cat._id)}
          aria-expanded={sub.length ? activeMenu === cat._id : undefined}
          className={cn(linkBase, activeMenu === cat._id && "after:scale-x-100")}
        >
          {cat.nombre}
        </Link>
      ))}

      <Link href="/marcas" prefetch={false} className={linkBase} onMouseEnter={() => open("none")}>
        Diseñadores
      </Link>

      <Link href="/ofertas" prefetch={false} className={cn(linkBase, "text-price-sale after:bg-price-sale")} onMouseEnter={() => open("none")}>
        Ofertas
      </Link>

      {/* Panel a todo el ancho (se ancla al contenedor relativo del NavBar) */}
      {active && (
        <div
          className="absolute inset-x-0 top-full z-dropdown border-y border-border-primary bg-surface-primary animate-in fade-in-0 duration-fast"
          onMouseEnter={() => open(active.cat._id)}
        >
          <div className="mx-auto grid max-w-[1400px] grid-cols-[1fr_1fr_320px] gap-10 px-8 py-8">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-text-primary">Categorías</p>
              <ul className="grid grid-cols-1 gap-2.5">
                <li>
                  <Link
                    href={routes.catalog({ category: active.cat.slug })}
                    prefetch={false}
                    onClick={() => setActiveMenu(null)}
                    className="text-sm font-medium text-text-primary hover:underline"
                  >
                    Ver todo {active.cat.nombre.toLowerCase()}
                  </Link>
                </li>
                {active.sub.map((s) => (
                  <li key={s._id}>
                    <Link
                      href={routes.catalog({ category: s.slug })}
                      prefetch={false}
                      onClick={() => setActiveMenu(null)}
                      className="text-sm text-text-secondary hover:text-text-primary hover:underline"
                    >
                      {s.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              {collections.length > 0 && (
                <>
                  <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-text-primary">Tendencias</p>
                  <ul className="grid gap-2.5">
                    {collections.slice(0, 8).map((col) => (
                      <li key={col._id}>
                        <Link
                          href={`/colecciones/${col.slug}`}
                          prefetch={false}
                          onClick={() => setActiveMenu(null)}
                          className="text-sm text-text-secondary hover:text-text-primary hover:underline"
                        >
                          {col.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {active.cat.image && (
              <Link
                href={routes.catalog({ category: active.cat.slug })}
                prefetch={false}
                onClick={() => setActiveMenu(null)}
                className="group block"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-surface-secondary">
                  <Image
                    src={active.cat.image}
                    alt={active.cat.nombre}
                    fill
                    sizes="320px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-text-primary">Descubre {active.cat.nombre.toLowerCase()}</p>
                <p className="text-sm text-text-secondary underline underline-offset-4">Comprar ahora</p>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
