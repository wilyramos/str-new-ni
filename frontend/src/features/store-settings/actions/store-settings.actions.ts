"use server";
// File: frontend/src/features/store-settings/actions/store-settings.actions.ts

import { revalidatePath, revalidateTag } from "next/cache";
import { verifySession } from "@/auth/dal";
import {
    StoreSettings,
    StoreSettingsApiResponseSchema,
    UpdateStoreSettingsDTO,
} from "@/features/store-settings/schemas/store-settings.schema";
import { STORE_SETTINGS_TAG } from "@/features/store-settings/services/store-settings.service";

export type UpdateStoreSettingsResult =
    | { ok: true; data: StoreSettings }
    | { ok: false; error: string };

export async function updateStoreSettingsAction(data: UpdateStoreSettingsDTO): Promise<UpdateStoreSettingsResult> {
    const session = await verifySession();

    try {
        const res = await fetch(`${process.env.API_URL}/settings/v3`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.token}`,
            },
            body: JSON.stringify(data),
        });

        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
            return { ok: false, error: (json as { message?: string }).message || "No se pudo guardar la configuración." };
        }

        const parsed = StoreSettingsApiResponseSchema.safeParse(json);
        if (!parsed.success) return { ok: false, error: "Respuesta inesperada del servidor." };

        // Nombre, logo, colores y SEO se usan en el layout raíz: se refresca todo.
        revalidateTag(STORE_SETTINGS_TAG);
        revalidatePath("/", "layout");
        return { ok: true, data: parsed.data.data };
    } catch (error) {
        console.error("Error de red al guardar la configuración:", error);
        return { ok: false, error: "Fallo de conexión con el servidor. Intenta nuevamente." };
    }
}
