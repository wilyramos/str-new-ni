"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
    RECENTLY_VIEWED_MAX,
    RECENTLY_VIEWED_STORAGE_KEY,
    RECENTLY_VIEWED_STORAGE_VERSION,
    RecentlyViewedSnapshotSchema,
    type RecentlyViewedSnapshot,
} from "../schemas/recently-viewed.schema";

/** Clave anterior del historial (módulo retirado). Se borra una vez al cargar. */
const LEGACY_STORAGE_KEY = "gophone-recent-v3";

/**
 * Valida, ordena (más reciente primero), elimina duplicados por slug y limita la cantidad.
 * Cualquier entrada corrupta o de otra versión se descarta sin romper la página.
 */
export function sanitizeRecentlyViewed(input: unknown): RecentlyViewedSnapshot[] {
    if (!Array.isArray(input)) return [];

    const valid: RecentlyViewedSnapshot[] = [];
    for (const item of input) {
        const parsed = RecentlyViewedSnapshotSchema.safeParse(item);
        if (parsed.success) valid.push(parsed.data);
    }

    valid.sort((a, b) => b.viewedAt - a.viewedAt);

    const seen = new Set<string>();
    const unique: RecentlyViewedSnapshot[] = [];
    for (const entry of valid) {
        if (seen.has(entry.slug)) continue;
        seen.add(entry.slug);
        unique.push(entry);
        if (unique.length === RECENTLY_VIEWED_MAX) break;
    }
    return unique;
}

/** Acceso a localStorage tolerante a errores (modo privado, cuota llena, SSR, JSON corrupto). */
const safeStorage = {
    getItem: (key: string): string | null => {
        try {
            const raw = window.localStorage.getItem(key);
            if (raw === null) return null;
            JSON.parse(raw);
            return raw;
        } catch (error) {
            // Un valor ilegible se descarta y se trata como historial vacío.
            // Sin esto, la hidratación nunca terminaría y la sección quedaría oculta.
            if (error instanceof SyntaxError) safeStorage.removeItem(key);
            return null;
        }
    },
    setItem: (key: string, value: string): void => {
        try {
            window.localStorage.setItem(key, value);
        } catch {
            /* sin persistencia: el historial sigue en memoria */
        }
    },
    removeItem: (key: string): void => {
        try {
            window.localStorage.removeItem(key);
        } catch {
            /* nada que hacer */
        }
    },
};

interface RecentlyViewedState {
    entries: RecentlyViewedSnapshot[];
    hydrated: boolean;
    track: (snapshot: RecentlyViewedSnapshot) => void;
    remove: (slug: string) => void;
    clear: () => void;
    setHydrated: (value: boolean) => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
    persist(
        (set, get) => ({
            entries: [],
            hydrated: false,
            track: (snapshot) =>
                set({
                    entries: sanitizeRecentlyViewed([
                        snapshot,
                        ...get().entries.filter((entry) => entry.slug !== snapshot.slug),
                    ]),
                }),
            remove: (slug) => set({ entries: get().entries.filter((entry) => entry.slug !== slug) }),
            clear: () => set({ entries: [] }),
            setHydrated: (value) => set({ hydrated: value }),
        }),
        {
            name: RECENTLY_VIEWED_STORAGE_KEY,
            version: RECENTLY_VIEWED_STORAGE_VERSION,
            storage: createJSONStorage(() => safeStorage),
            partialize: (state) => ({ entries: state.entries }),
            // Une lo que llegó de localStorage con lo visto antes de hidratar.
            merge: (persisted, current) => {
                const stored = (persisted as { entries?: unknown } | undefined)?.entries;
                return {
                    ...current,
                    entries: sanitizeRecentlyViewed([...current.entries, ...(Array.isArray(stored) ? stored : [])]),
                };
            },
            onRehydrateStorage: () => (state) => {
                state?.setHydrated(true);
            },
        },
    ),
);

if (typeof window !== "undefined") {
    safeStorage.removeItem(LEGACY_STORAGE_KEY);
}
