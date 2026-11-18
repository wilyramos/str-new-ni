// File: frontend/src/modules/page/admin/PageFiltersComponent.tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";

interface FiltersProps {
    filters: {
        isActive?: string;
    };
}

export default function PageFiltersComponent({ filters }: FiltersProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const handleFilterChange = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value) {
            params.set(key, value);
        } else {
            params.delete(key);
        }
        params.set("page", "1"); // Reiniciar a la primera página tras filtrar
        router.push(`?${params.toString()}`);
    };

    const handleReset = () => {
        router.push("?");
    };

    const hasActiveFilters = !!filters.isActive;

    return (
        <div className="bg-surface-primary p-4 rounded-xl border border-border-primary shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 items-end sm:items-center justify-between">
                <div className="flex flex-wrap gap-3 w-full sm:w-auto">
                    {/* Filtro por Estado de la Página */}
                    <div className="flex flex-col gap-1 w-full sm:w-40">
                        <label className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">
                            Estado
                        </label>
                        <select
                            value={filters.isActive || ""}
                            onChange={(e) => handleFilterChange("isActive", e.target.value)}
                            className="w-full bg-surface-primary border border-border-primary rounded-lg h-9 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                            <option value="">Todos los estados</option>
                            <option value="true">Activas</option>
                            <option value="false">Inactivas</option>
                        </select>
                    </div>
                </div>

                {hasActiveFilters && (
                    <button
                        onClick={handleReset}
                        className="flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-status-error hover:bg-status-error/10 rounded-lg transition-colors border border-dashed border-status-error/30"
                    >
                        <X className="w-3.5 h-3.5" />
                        Limpiar Filtros
                    </button>
                )}
            </div>
        </div>
    );
}