// File: frontend/src/components/home/TopBarAdServer.tsx
import { AdvertisementService } from "@/features/advertisement/services/advertisement-service";
import type { TAdvertisement } from "@/features/advertisement/schemas/advertisement.schema";

/** Avisos activos de tipo barra superior. Lista vacía si no hay o si la API falla. */
export async function getTopBarAds(): Promise<TAdvertisement[]> {
  try {
    const ads = await AdvertisementService.getActiveAds();
    return ads.filter((ad) => ad.layout === "top_bar");
  } catch {
    return [];
  }
}
