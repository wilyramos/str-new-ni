// File: frontend/components/catalog/CatalogSidebar.tsx
"use client";

import { useMemo } from "react";
import { useCatalogNav } from "./hooks/useCatalogNav";
import type { CatalogFilters } from "@/features/product/schemas/product.schema";
import { Accordion } from "@/components/ui/accordion";
import PriceRangeFilter from "./PriceRangeFilter";
import ActiveFiltersSidebar from "./ActiveFiltersSidebar";
import ColorCircle from "../shared/ColorCircle";
import { FilterGroup, FilterOptionList, FilterChipGrid, type FilterOption } from "./FilterGroup";

interface Props {
  filters: CatalogFilters;
}

/** "talla-calzado" → "Talla calzado". */
function formatAttrName(name: string) {
  const text = name.replace(/[-_]/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Las tallas van en mayúsculas (xs → XS); el resto con guiones convertidos en espacios. */
function formatAttrValue(name: string, value: string) {
  if (name.toLowerCase().includes("talla")) return value.toUpperCase();
  const text = value.replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Orden fijo de los atributos de moda; el resto va después, en orden alfabético. */
const ATTRIBUTE_PRIORITY: Record<string, number> = {
  talla: 1,
  "talla-calzado": 2,
  color: 3,
  material: 4,
};

export default function CatalogSidebar({ filters }: Props) {
  const { setCategory, setBrand, setLine, updateFilter, isCategoryActive, isBrandActive, isLineActive, searchParams } =
    useCatalogNav();

  const sorted = useMemo(() => {
    const byName = (a: { nombre: string }, b: { nombre: string }) => a.nombre.localeCompare(b.nombre);
    return {
      categories: [...filters.categories].sort(byName),
      brands: [...filters.brands].sort(byName),
      lines: [...filters.lines].sort(byName),
      atributos: [...filters.atributos]
        .sort((a, b) => {
          const pa = ATTRIBUTE_PRIORITY[a.name.toLowerCase()] ?? 999;
          const pb = ATTRIBUTE_PRIORITY[b.name.toLowerCase()] ?? 999;
          return pa !== pb ? pa - pb : a.name.localeCompare(b.name);
        })
        .map((attr) => ({
          ...attr,
          values:
            attr.type === "size"
              ? attr.values
              : [...attr.values].sort((a, b) => {
                  const va = typeof a === "string" ? a : a.value;
                  const vb = typeof b === "string" ? b : b.value;
                  return va.localeCompare(vb);
                }),
        })),
    };
  }, [filters]);

  const categoryOptions: FilterOption[] = sorted.categories.map((c) => ({
    key: c.slug,
    label: c.nombre,
    count: c.count,
    active: isCategoryActive(c.slug),
  }));
  const brandOptions: FilterOption[] = sorted.brands.map((b) => ({
    key: b.slug,
    label: b.nombre,
    count: b.count,
    active: isBrandActive(b.slug),
  }));
  const lineOptions: FilterOption[] = sorted.lines.map((l) => ({
    key: l.slug,
    label: l.nombre,
    count: l.count,
    active: isLineActive(l.slug),
  }));

  const defaultOpen = [
    "categories",
    "price",
    ...sorted.atributos.filter((a) => a.type === "size").map((a) => `attr-${a.name}`),
  ];

  return (
    <div className="w-full select-none bg-surface-primary px-1 pb-8">
      <ActiveFiltersSidebar />

      <Accordion type="multiple" className="w-full" defaultValue={defaultOpen}>
        <PriceRangeFilter filters={filters} />

        {categoryOptions.length > 0 && (
          <FilterGroup value="categories" title="Categorías" activeCount={categoryOptions.filter((o) => o.active).length}>
            <FilterOptionList options={categoryOptions} onToggle={setCategory} />
          </FilterGroup>
        )}

        {brandOptions.length > 0 && (
          <FilterGroup value="brands" title="Marcas" activeCount={brandOptions.filter((o) => o.active).length}>
            <FilterOptionList options={brandOptions} onToggle={setBrand} emptyText="No hay marcas" />
          </FilterGroup>
        )}

        {lineOptions.length > 0 && (
          <FilterGroup value="lines" title="Modelos" activeCount={lineOptions.filter((o) => o.active).length}>
            <FilterOptionList options={lineOptions} onToggle={setLine} emptyText="No hay modelos" />
          </FilterGroup>
        )}

        {sorted.atributos.map((attr) => {
          const title = formatAttrName(attr.name);
          const selected = searchParams.getAll(attr.name);
          const isSize = attr.type === "size";
          const isColor = attr.type === "color" || attr.name.toLowerCase().includes("color");

          const options: FilterOption[] = attr.values.map((val) => {
            const key = typeof val === "string" ? val : val.value;
            const count = typeof val === "string" ? undefined : val.count;
            return {
              key,
              label: formatAttrValue(attr.name, key),
              count,
              active: selected.includes(key),
              swatch: isColor && !isSize ? <ColorCircle color={key} size={12} /> : undefined,
            };
          });

          return (
            <FilterGroup key={attr.name} value={`attr-${attr.name}`} title={title} activeCount={selected.length}>
              {isSize ? (
                <FilterChipGrid options={options} onToggle={(k) => updateFilter(attr.name, k)} label={title} />
              ) : (
                <FilterOptionList options={options} onToggle={(k) => updateFilter(attr.name, k)} />
              )}
            </FilterGroup>
          );
        })}
      </Accordion>
    </div>
  );
}
