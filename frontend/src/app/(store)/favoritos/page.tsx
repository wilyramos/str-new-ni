// File: frontend/app/(store)/favoritos/page.tsx
import { Suspense } from "react";
import type { Metadata } from "next";
import FavoritesView from "@/components/favorites/FavoritesView";
import { FavoritesGridSkeleton } from "@/components/favorites/FavoritesSkeleton";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";

export async function generateMetadata(): Promise<Metadata> {
    const storeName = (await getStoreSettings()).identity.storeName;
    return {
      title: "Mis Favoritos",
      description: `Tus productos favoritos guardados en ${storeName}.`,
      robots: { index: false, follow: true },
    };
}

export default function FavoritesPage() {
  return (
    <Suspense fallback={<FavoritesGridSkeleton />}>
      <FavoritesView />
    </Suspense>
  );
}