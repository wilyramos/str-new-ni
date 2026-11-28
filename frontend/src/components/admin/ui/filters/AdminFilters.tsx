// File: frontend/components/admin/ui/filters/AdminFilters.tsx
"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AdminFilterBar from "@/components/admin/ui/page/AdminFilterBar";
import { useAdminFilters } from "./useAdminFilters";

/** Valor interno para "sin filtro" (Radix Select no admite cadena vacía). */
const ALL = "__all__";

export type AdminFilterField =
    | {
          kind: "search";
          param: string;
          placeholder: string;
          initial?: string;
      }
    | {
          kind: "select";
          param: string;
          label: string;
          /** Texto de la opción "todos". */
          allLabel: string;
          options: { value: string; label: string }[];
          initial?: string;
      };

interface AdminFiltersProps {
    fields: AdminFilterField[];
}

/**
 * Barra de filtros declarativa: búsqueda de texto y selectores, sincronizados con la URL.
 * Cubre la mayoría de listados; cada página solo describe sus campos.
 */
export default function AdminFilters({ fields }: AdminFiltersProps) {
    const initial = Object.fromEntries(fields.map((f) => [f.param, f.initial ?? ""]));
    const { values, setText, setImmediate, reset, hasActive, isPending } = useAdminFilters(initial);

    return (
        <AdminFilterBar
            reset={
                hasActive ? (
                    <Button variant="ghost" size="sm" onClick={reset} disabled={isPending}>
                        Limpiar filtros
                    </Button>
                ) : undefined
            }
        >
            {fields.map((field) =>
                field.kind === "search" ? (
                    <div key={field.param} className="relative min-w-[240px] flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary" />
                        <Input
                            type="search"
                            aria-label={field.placeholder}
                            placeholder={field.placeholder}
                            value={values[field.param] ?? ""}
                            onChange={(e) => setText(field.param, e.target.value)}
                            disabled={isPending}
                            className="pl-9"
                        />
                    </div>
                ) : (
                    <div key={field.param} className="min-w-[180px] space-y-1.5">
                        <Label htmlFor={`filter-${field.param}`}>{field.label}</Label>
                        <Select
                            value={values[field.param] || ALL}
                            onValueChange={(v) => setImmediate(field.param, v === ALL ? "" : v)}
                            disabled={isPending}
                        >
                            <SelectTrigger id={`filter-${field.param}`}>
                                <SelectValue placeholder={field.allLabel} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>{field.allLabel}</SelectItem>
                                {field.options.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                ),
            )}
        </AdminFilterBar>
    );
}
