"use client";

import { ArrowUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCatalogNav } from "./hooks/useCatalogNav";
import Breadcrumbs from "@/components/ui/breadcrumbs";

export type TitlePart = {
  text: string;
  italic?: boolean;
};

interface Props {
  title: TitlePart[];
  totalProducts: number;
  breadcrumbs: { label: string; href: string }[];
  subtitle?: string;
}

export default function CatalogHeader({ title, totalProducts, breadcrumbs, subtitle }: Props) {
  const { updateFilter, searchParams } = useCatalogNav();
  const currentSort = searchParams.get("sort") || "recientes";

  // La última miga es la página actual; las intermedias sin destino ("#") no se enlazan.
  const breadcrumbItems = breadcrumbs.slice(0, -1).filter((b) => b.href !== "#");
  const currentBreadcrumb = breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1] : undefined;

  return (
    <div className="flex w-full flex-col gap-5 pb-8 pt-6 select-none md:pb-10">

      {/* Componente de Breadcrumbs Unificado */}
      {breadcrumbs.length > 0 && (
        <div className="">
          <Breadcrumbs
            items={breadcrumbItems}
            current={currentBreadcrumb?.label}
          />
        </div>
      )}

      {/* Header Title & Sorting */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary md:text-[32px]">
            {title.map((part, i) => (
              <span key={i} className={part.italic ? "font-normal text-text-secondary" : ""}>
                {part.text}{" "}
              </span>
            ))}
          </h1>
          {subtitle && <p className="max-w-2xl text-sm leading-relaxed text-text-secondary md:text-base">{subtitle}</p>}
          <span className="text-sm text-text-tertiary">
            {totalProducts.toLocaleString("es-PE")} {totalProducts === 1 ? "artículo" : "artículos"}
          </span>
        </div>

        {/* Sorting Desktop */}
        <div className="hidden items-center gap-2 md:flex">
          <span className="text-sm text-text-secondary">Ordenar por</span>
          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-3 z-10 size-3.5 text-text-tertiary" />
            <Select
              value={currentSort}
              onValueChange={(val) => updateFilter("sort", val)}
            >
              <SelectTrigger className="h-10 w-[210px] rounded-lg border-border-primary bg-surface-primary pl-8 pr-3 text-sm font-medium text-text-primary transition-colors duration-fast hover:border-text-primary">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>

              <SelectContent align="end" className="border-border-primary ">
                <SelectItem value="relevancia" className="cursor-pointer text-xs focus:bg-surface-secondary">Relevancia</SelectItem>
                <SelectItem value="recientes" className="cursor-pointer text-xs focus:bg-surface-secondary">Novedades</SelectItem>
                <SelectItem value="discount" className="cursor-pointer text-xs focus:bg-surface-secondary">Mayor Descuento</SelectItem>
                <SelectItem value="price-asc" className="cursor-pointer text-xs focus:bg-surface-secondary">Precio: Menor a Mayor</SelectItem>
                <SelectItem value="price-desc" className="cursor-pointer text-xs focus:bg-surface-secondary">Precio: Mayor a Menor</SelectItem>
                <SelectItem value="name-asc" className="cursor-pointer text-xs focus:bg-surface-secondary">Nombre: A - Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}