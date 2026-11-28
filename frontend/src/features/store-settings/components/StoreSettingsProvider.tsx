"use client";
// File: frontend/src/features/store-settings/components/StoreSettingsProvider.tsx
// Expone la configuración de la tienda a los componentes cliente (logo, footer, WhatsApp...).

import { createContext, useContext } from "react";
import { STORE_SETTINGS_FALLBACK, StoreSettings } from "@/features/store-settings/schemas/store-settings.schema";

const StoreSettingsContext = createContext<StoreSettings>(STORE_SETTINGS_FALLBACK);

export function StoreSettingsProvider({ settings, children }: { settings: StoreSettings; children: React.ReactNode }) {
    return <StoreSettingsContext.Provider value={settings}>{children}</StoreSettingsContext.Provider>;
}

/** Configuración actual de la tienda (el respaldo si no hay provider). */
export function useStoreSettings(): StoreSettings {
    return useContext(StoreSettingsContext);
}
