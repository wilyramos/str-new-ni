"use client";

// File: frontend/src/components/catalog/FilterGroup.tsx
// Piezas comunes del filtrado del catálogo. Todos los grupos usan la misma cabecera,
// la misma lista de opciones con casilla y la misma cuadrícula para tallas.

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { H4 } from "@/components/ui/typography";

/** Estilo único de cabecera, separador y título para todos los grupos (también el de precio). */
export const FILTER_TRIGGER =
  "group flex w-full items-center justify-between gap-2 py-4 outline-none hover:no-underline";
export const FILTER_ITEM = "border-b border-border-primary";
export const FILTER_TITLE = "text-sm font-medium text-text-primary";

/** Cabecera de grupo: título y, si hay filtros activos en ese grupo, cuántos. */
export function FilterGroup({
  value,
  title,
  activeCount = 0,
  children,
}: {
  value: string;
  title: string;
  activeCount?: number;
  children: ReactNode;
}) {
  return (
    <AccordionItem value={value} className={FILTER_ITEM}>
      <AccordionTrigger className={FILTER_TRIGGER}>
        <span className="flex items-center gap-2">
          <H4 className={FILTER_TITLE}>{title}</H4>
          {activeCount > 0 && (
            <span className="rounded-full bg-text-primary px-1.5 text-[10px] font-semibold leading-4 text-text-inverse tabular-nums">
              {activeCount}
            </span>
          )}
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-4 pt-0">{children}</AccordionContent>
    </AccordionItem>
  );
}

export interface FilterOption {
  key: string;
  label: string;
  count?: number;
  active: boolean;
  /** Color de muestra (solo para atributos de color). */
  swatch?: ReactNode;
}

/** Lista de opciones con casilla. Con muchas opciones muestra un buscador dentro del grupo. */
export function FilterOptionList({
  options,
  onToggle,
  searchThreshold = 8,
  emptyText = "Sin opciones",
}: {
  options: FilterOption[];
  onToggle: (key: string) => void;
  searchThreshold?: number;
  emptyText?: string;
}) {
  const [query, setQuery] = useState("");
  const showSearch = options.length > searchThreshold;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div className="space-y-2">
      {showSearch && (
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar…"
          aria-label="Buscar opciones"
          className="h-8 w-full rounded-md border border-border-primary bg-surface-primary px-2.5 text-xs text-text-primary outline-none placeholder:text-text-tertiary focus-visible:border-text-primary"
        />
      )}

      <ul className="max-h-[260px] space-y-0.5 overflow-y-auto pr-1" role="group">
        {visible.length === 0 && <li className="py-1.5 text-xs text-text-tertiary">{emptyText}</li>}
        {visible.map((opt) => (
          <li key={opt.key}>
            <button
              type="button"
              role="checkbox"
              aria-checked={opt.active}
              onClick={() => onToggle(opt.key)}
              className="group flex w-full items-center gap-3 rounded-md py-1.5 text-left outline-none focus-visible:ring-1 focus-visible:ring-text-primary"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                  opt.active ? "border-text-primary bg-text-primary text-text-inverse" : "border-border-primary bg-surface-primary group-hover:border-text-primary",
                )}
              >
                {opt.active && <Check className="size-3" strokeWidth={3} />}
              </span>
              {opt.swatch}
              <span
                className={cn(
                  "min-w-0 flex-1 text-sm leading-snug transition-colors",
                  opt.active ? "font-medium text-text-primary" : "text-text-secondary group-hover:text-text-primary",
                )}
              >
                {opt.label}
              </span>
              {opt.count !== undefined && (
                <span className={cn("text-xs tabular-nums", opt.active ? "text-text-primary" : "text-text-tertiary")}>{opt.count}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Cuadrícula de valores (tallas): mismo estilo que el selector de la ficha de producto. */
export function FilterChipGrid({
  options,
  onToggle,
  label,
}: {
  options: FilterOption[];
  onToggle: (key: string) => void;
  label: string;
}) {
  return (
    <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={label}>
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          aria-pressed={opt.active}
          title={opt.count !== undefined ? `${opt.count} productos` : undefined}
          onClick={() => onToggle(opt.key)}
          className={cn(
            "flex h-9 items-center justify-center rounded-md border text-sm uppercase transition-colors outline-none focus-visible:ring-1 focus-visible:ring-text-primary",
            opt.active ? "border-text-primary bg-text-primary text-text-inverse" : "border-border-primary text-text-primary hover:border-text-primary",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
