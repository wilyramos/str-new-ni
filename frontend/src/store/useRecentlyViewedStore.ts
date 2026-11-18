/* File: src/store/useRecentlyViewedStore.ts */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ProductWithCategory } from "@/features/product/schemas/product.schema";

interface RecentlyViewedState {
    history: ProductWithCategory[];
    addProduct: (product: ProductWithCategory) => void;
    clearHistory: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
    persist(
        (set) => ({
            history: [],
            addProduct: (product) => set((state) => {
                const filtered = state.history.filter((p) => p.slug !== product.slug);
                const updated = [product, ...filtered].slice(0, 6);
                return { history: updated };
            }),
            clearHistory: () => set({ history: [] }),
        }),
        { name: 'gophone-recent-v3' } // LocalStorage Key
    )
);