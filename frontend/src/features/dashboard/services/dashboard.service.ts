// File: frontend/src/features/dashboard/services/dashboard.service.ts
import "server-only";

import { Overview, OverviewApiResponseSchema, OverviewDays } from "@/features/dashboard/schemas/dashboard.schema";

const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/** Resumen del panel. Devuelve null si la API falla, para mostrar un aviso en lugar de romper la página. */
export async function getOverview(days: OverviewDays, token: string): Promise<Overview | null> {
    try {
        const res = await fetch(`${API_URL}/reports/v3/overview?days=${days}`, {
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            cache: "no-store",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const parsed = OverviewApiResponseSchema.safeParse(await res.json());
        if (!parsed.success) {
            console.error("Resumen del panel con formato inesperado:", parsed.error.format());
            return null;
        }
        return parsed.data.data;
    } catch (error) {
        console.error("No se pudo obtener el resumen del panel:", error);
        return null;
    }
}
