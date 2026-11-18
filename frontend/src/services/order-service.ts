// File: frontend/src/services/order-service.ts

import { getTokenOptional } from "../auth/dal";
import {
    OrderApiResponseSchema,
    OrderPaginatedApiResponseSchema,
    OrderStatsApiResponseSchema,
    type CreateOrderDTO,
    type OrderResponse,
    type OrderPaginatedApiResponse,
    type OrderFilters,
    type OrderStatus,
    type PaymentStatus,
    type OrderShopifyStats,
    OrderStatusOnlyResponseSchema
} from "@/schemas/order.schema";

const API_URL = process.env.API_URL || "http://localhost:4000/api";
// Operaciones de administración migradas a v3 (mismas formas de respuesta)
const BASE_V3 = `${API_URL}/orders/v3`;

async function authHeaders(includeContentType = true): Promise<HeadersInit> {
    const token = await getTokenOptional();
    const headers: Record<string, string> = {};

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    if (includeContentType) {
        headers["Content-Type"] = "application/json";
    }

    return headers;
}

async function apiFetch<T>(
    url: string,
    schema: { safeParse: (data: unknown) => { success: boolean; data?: T; error?: { message: string } } },
    init?: RequestInit
): Promise<T> {
    const res = await fetch(url, init);

    if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(body?.message ?? `Error ${res.status}: ${res.statusText}`);
    }

    const json = await res.json();
    const parsed = schema.safeParse(json);

    if (!parsed.success) {
        throw new Error(`Schema mismatch: ${parsed.error?.message ?? "Estructura de datos desconocida"}`);
    }

    return parsed.data as T;
}

export const orderService = {

    // ─── ADMIN ────────────────────────────────────────────────────────────────

    async getOrderStats(filters: { from?: string; to?: string } = {}): Promise<OrderShopifyStats> {
        const params = new URLSearchParams();
        if (filters.from) params.set("from", filters.from);
        if (filters.to) params.set("to", filters.to);

        const res = await fetch(`${BASE_V3}/admin/stats${params.size ? `?${params}` : ""}`, {
            headers: await authHeaders(false),
            cache: "no-store",
        });

        if (!res.ok) throw new Error("Error al obtener estadísticas de las órdenes");

        const parsed = OrderStatsApiResponseSchema.parse(await res.json());
        return parsed.data;
    },

    async assignTracking(id: string, trackingNumber: string): Promise<OrderResponse> {
        const response = await apiFetch<{ ok: true; data: OrderResponse }>(
            `${BASE_V3}/admin/${id}/tracking`,
            OrderApiResponseSchema,
            {
                method: "PATCH",
                headers: await authHeaders(),
                body: JSON.stringify({ trackingNumber }),
            }
        );
        return response.data;
    },

    async refundOrder(id: string, reason?: string): Promise<OrderResponse> {
        const response = await apiFetch<{ ok: true; data: OrderResponse }>(
            `${BASE_V3}/admin/${id}/refund`,
            OrderApiResponseSchema,
            {
                method: "PATCH",
                headers: await authHeaders(),
                body: JSON.stringify({ reason }),
            }
        );
        return response.data;
    },

    async cancelOrder(id: string, reason?: string): Promise<OrderResponse> {
        const response = await apiFetch<{ ok: true; data: OrderResponse }>(
            `${BASE_V3}/${id}/cancel`,
            OrderApiResponseSchema,
            {
                method: "PATCH",
                headers: await authHeaders(),
                body: JSON.stringify({ reason }),
            }
        );
        return response.data;
    },

    async resendConfirmationEmail(id: string): Promise<{ success: boolean; message: string }> {
        const response = await apiFetch<{ ok: true; data: { success: boolean; message: string } }>(
            `${BASE_V3}/admin/${id}/resend-email`,
            {
                safeParse: (d: unknown) => {
                    const res = d as { ok?: boolean; data?: { success: boolean; message: string } };
                    return {
                        success: true,
                        data: {
                            ok: true as const,
                            data: res?.data ?? { success: false, message: "Respuesta inválida" },
                        },
                    };
                },
            },
            {
                method: "POST",
                headers: await authHeaders(),
            }
        );
        return response.data;
    },

    async generateBoleta(id: string): Promise<OrderResponse> {
        const response = await apiFetch<{ ok: true; data: OrderResponse }>(
            `${BASE_V3}/admin/${id}/generate-boleta`,
            OrderApiResponseSchema,
            {
                method: "POST",
                headers: await authHeaders(),
            }
        );
        return response.data;
    },
    // File: frontend/src/services/order-service.ts

    async generateCreditNote(id: string, reason: string): Promise<OrderResponse> {
        const response = await apiFetch<{ ok: true; data: OrderResponse }>(
            `${BASE_V3}/admin/${id}/generate-credit-note`,
            OrderApiResponseSchema,
            {
                method: "POST",
                headers: await authHeaders(),
                body: JSON.stringify({ reason }),
            }
        );
        return response.data;
    },

    async generateVoid(id: string, motivo: string): Promise<OrderResponse> {
        const response = await apiFetch<{ ok: true; data: OrderResponse }>(
            `${BASE_V3}/admin/${id}/generate-void`,
            OrderApiResponseSchema,
            {
                method: "POST",
                headers: await authHeaders(),
                body: JSON.stringify({ motivo }),
            }
        );
        return response.data;
    },

    getOrdersPDFUrl(
        orderIds: string[],
        type: 'packing_slip' | 'sale_note' | 'shipping_label' = 'packing_slip',
        format: 'A4' | 'thermal_80mm' = 'A4'
    ): string {
        const params = new URLSearchParams({
            ids: orderIds.join(","),
            type,
            format,
        });
        return `/api/admin/orders/pdf?${params.toString()}`;
    }
};