// File: frontend/components/admin/ui/filters/AdminSearchFilter.tsx
"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import AdminFilterBar from "@/components/admin/ui/page/AdminFilterBar";
import { useAdminFilters } from "./useAdminFilters";

interface AdminSearchFilterProps {
    placeholder: string;
    /** Nombre del parámetro en la URL. */
    param?: string;
    /** Valor inicial (normalmente leído de la URL en el servidor). */
    initial?: string;
}

/** Búsqueda de texto única para un listado. */
export default function AdminSearchFilter({ placeholder, param = "search", initial = "" }: AdminSearchFilterProps) {
    const { values, setText, reset, hasActive, isPending } = useAdminFilters({ [param]: initial });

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
            <div className="relative min-w-[240px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary" />
                <Input
                    type="search"
                    aria-label={placeholder}
                    placeholder={placeholder}
                    value={values[param] ?? ""}
                    onChange={(e) => setText(param, e.target.value)}
                    disabled={isPending}
                    className="pl-9"
                />
            </div>
        </AdminFilterBar>
    );
}
