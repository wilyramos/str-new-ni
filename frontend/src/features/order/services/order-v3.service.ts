// File: frontend/src/services/order-v3.service.ts
import { z } from "zod";
import { HttpClient, apiHttpClient } from "@/lib/http-client";
import { OrderResponseSchema as AdminOrderSchema } from "@/features/order/schemas/order.schema";
import { 
    OrderResponseSchema, 
    OrderResponse, 
    ApiResponseSchema,
    PaginatedOrderResponseSchema
} from "@/features/order/schemas/order-v3.schema";

export class OrderService {
    constructor(private readonly http: HttpClient) { }

    /**
     * Obtiene una orden por su número correlativo (ej. 1234567890)
     */
    async getByOrderNumber(orderNumber: string, token?: string): Promise<OrderResponse> {
        const ResponseSchema = ApiResponseSchema(OrderResponseSchema);

        const response = await this.http.get<unknown>(`/orders/v3/number/${orderNumber}`, {
            token,
            cache: "no-store",
        });

        const parsed = ResponseSchema.parse(response);
        return parsed.data;
    }

    /**
     * Obtiene el historial de órdenes del usuario autenticado
     */
    async getMyOrders(token: string, page = 1): Promise<{ data: OrderResponse[], total: number }> {
        // 1. Usamos <unknown> en lugar de <any> por seguridad
        const response = await this.http.get<unknown>(`/orders/v3/my-orders?page=${page}&limit=10`, {
            token,
            cache: "no-store",
        });
        
        // 2. Parseamos con Zod para garantizar las propiedades y tipado seguro
        const parsed = PaginatedOrderResponseSchema.parse(response);
        
        return {
            data: parsed.data,
            total: parsed.total
        };
    }

    // ── Administración (solo lectura y estado; el resto de operaciones se gestiona en /orders/v3) ──

    async listAdmin(
        filters: { status?: string; email?: string; page?: number; limit?: number; from?: string; to?: string },
        token: string
    ) {
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(filters)) {
            if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
        }
        const response = await this.http.get<unknown>(`/orders/v3?${params.toString()}`, {
            token,
            cache: "no-store",
        });
        const parsed = z
            .object({
                data: z.array(AdminOrderSchema),
                meta: z.object({ total: z.number(), page: z.number(), pages: z.number(), limit: z.number().optional() }),
            })
            .parse(response);
        return { orders: parsed.data, meta: parsed.meta };
    }

    async getById(id: string, token: string) {
        const response = await this.http.get<unknown>(`/orders/v3/${id}`, { token, cache: "no-store" });
        return ApiResponseSchema(AdminOrderSchema).parse(response).data;
    }

    async updateStatus(id: string, status: string, reason: string | undefined, token: string) {
        const response = await this.http.patch<unknown>(`/orders/v3/${id}/status`, { status, reason }, { token });
        return ApiResponseSchema(AdminOrderSchema).parse(response).data;
    }
}

export const orderService = new OrderService(apiHttpClient);