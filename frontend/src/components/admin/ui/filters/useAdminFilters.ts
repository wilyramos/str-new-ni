// File: frontend/components/admin/ui/filters/useAdminFilters.ts
"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type FilterValues = Record<string, string>;

interface Options {
    /** Espera tras la última tecla antes de actualizar la URL (campos de texto). */
    debounceMs?: number;
}

/**
 * Estado de filtros sincronizado con la URL del listado.
 * - Los campos de texto se aplican con retardo (debounce).
 * - Cualquier cambio vuelve a la página 1.
 * - Los valores vacíos se quitan de la URL.
 */
export function useAdminFilters(initial: FilterValues, options: Options = {}) {
    const { debounceMs = 400 } = options;
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    const [values, setValues] = useState<FilterValues>(initial);
    const skipFirst = useRef(true);

    const pushUrl = useCallback(
        (next: FilterValues) => {
            const params = new URLSearchParams(searchParams.toString());
            params.set("page", "1");
            for (const [key, value] of Object.entries(next)) {
                if (value) params.set(key, value);
                else params.delete(key);
            }
            startTransition(() => {
                router.push(`${pathname}?${params.toString()}`);
            });
        },
        [pathname, router, searchParams],
    );

    // Campos de texto: aplicar tras una pausa.
    useEffect(() => {
        if (skipFirst.current) {
            skipFirst.current = false;
            return;
        }
        const handle = setTimeout(() => pushUrl(values), debounceMs);
        return () => clearTimeout(handle);
    }, [values, debounceMs, pushUrl]);

    /** Actualiza un campo de texto (se aplica con retardo). */
    const setText = (key: string, value: string) => setValues((prev) => ({ ...prev, [key]: value }));

    /** Actualiza un selector o chip (se aplica al instante). */
    const setImmediate = (key: string, value: string) => {
        const next = { ...values, [key]: value };
        setValues(next);
        pushUrl(next);
    };

    const reset = () => {
        const cleared = Object.fromEntries(Object.keys(values).map((k) => [k, ""])) as FilterValues;
        setValues(cleared);
        startTransition(() => router.push(pathname));
    };

    const hasActive = Object.values(values).some(Boolean);

    return { values, setText, setImmediate, reset, hasActive, isPending };
}
