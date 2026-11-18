// File: frontend/src/actions/order-actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getSession } from "@/auth/dal";
import { orderService } from "@/services/order-service";
import { orderService as orderV3 } from "@/services/order-v3.service";
import {
    CreateOrderDTOSchema,
    OrderStatusEnum,
    type OrderResponse,
    type OrderStatus,
    type PaymentStatus,
} from "@/schemas/order.schema";

export type ActionState<T = unknown> =
    | { ok: true; data: T; error?: never }
    | { ok: false; error: string; data?: never };

export type PaginatedOrdersState = ActionState<{
    orders: OrderResponse[];
    total: number;
    page: number;
    pages: number;
}>;

function toErrorState(err: unknown): ActionState<never> {
    const message = err instanceof Error ? err.message : "Error inesperado. Intenta de nuevo.";
    return { ok: false, error: message };
}

// ════════════════════════════════════════════════════════════════════════════
// 1. CREAR ORDEN
// ════════════════════════════════════════════════════════════════════════════

// ════════════════════════════════════════════════════════════════════════════
// 2. OBTENER ORDEN POR NÚMERO
// ════════════════════════════════════════════════════════════════════════════

// ════════════════════════════════════════════════════════════════════════════
// 3. MIS ÓRDENES
// ════════════════════════════════════════════════════════════════════════════

// ════════════════════════════════════════════════════════════════════════════
// 4. ÓRDENES DE INVITADO
// ════════════════════════════════════════════════════════════════════════════

// ════════════════════════════════════════════════════════════════════════════
// 5. CANCELAR ORDEN (Cliente)
// ════════════════════════════════════════════════════════════════════════════

// ════════════════════════════════════════════════════════════════════════════
// 6. ADMIN — Listar todas las órdenes
// ════════════════════════════════════════════════════════════════════════════

export type AdminOrderFiltersInput = {
    status?: OrderStatus;
    email?: string;
    userId?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
};

// ════════════════════════════════════════════════════════════════════════════
// 7. ADMIN — Actualizar estado logístico
// ════════════════════════════════════════════════════════════════════════════

export async function updateOrderStatusAction(
    _prevState: ActionState<OrderResponse> | undefined,
    formData: FormData
): Promise<ActionState<OrderResponse>> {
    const session = await getSession();
    if (!session) return { ok: false, error: "No autorizado." };

    const orderId = (formData.get("orderId") as string | null)?.trim();
    const status = (formData.get("status") as string | null)?.trim();
    const reason = (formData.get("reason") as string | null)?.trim() || undefined;

    if (!orderId) return { ok: false, error: "ID de orden requerido." };

    const parsedStatus = OrderStatusEnum.safeParse(status);
    if (!parsedStatus.success) return { ok: false, error: "Estado inválido." };

    try {
        const order = await orderV3.updateStatus(orderId, parsedStatus.data, reason, session.token);
        revalidatePath("/admin/orders-v2");
        revalidatePath(`/admin/orders-v2/${orderId}`);
        return { ok: true, data: order };
    } catch (err) {
        return toErrorState(err);
    }
}

// ════════════════════════════════════════════════════════════════════════════
// 8. ADMIN — Asignar número de tracking
// ════════════════════════════════════════════════════════════════════════════

export async function assignTrackingAction(
    _prevState: ActionState<OrderResponse> | undefined,
    formData: FormData
): Promise<ActionState<OrderResponse>> {
    const session = await getSession();
    if (!session) return { ok: false, error: "No autorizado." };

    const orderId = (formData.get("orderId") as string | null)?.trim();
    const trackingNumber = (formData.get("trackingNumber") as string | null)?.trim();

    if (!orderId) return { ok: false, error: "ID de orden requerido." };
    if (!trackingNumber) return { ok: false, error: "Número de tracking requerido." };

    try {
        const order = await orderService.assignTracking(orderId, trackingNumber);
        revalidatePath("/admin/orders-v2");
        revalidatePath(`/admin/orders-v2/${orderId}`);
        return { ok: true, data: order };
    } catch (err) {
        return toErrorState(err);
    }
}

// ════════════════════════════════════════════════════════════════════════════
// 9. ADMIN — Ejecutar Reembolso manual
// ════════════════════════════════════════════════════════════════════════════

export async function refundOrderAction(
    _prevState: ActionState<OrderResponse> | undefined,
    formData: FormData
): Promise<ActionState<OrderResponse>> {
    const session = await getSession();
    if (!session) return { ok: false, error: "No autorizado." };

    const orderId = (formData.get("orderId") as string | null)?.trim();
    const reason = (formData.get("reason") as string | null)?.trim() || undefined;

    if (!orderId) return { ok: false, error: "ID de orden requerido." };

    try {
        const order = await orderService.refundOrder(orderId, reason);
        revalidatePath("/admin/orders-v2");
        revalidatePath(`/admin/orders-v2/${orderId}`);
        return { ok: true, data: order };
    } catch (err) {
        return toErrorState(err);
    }
}

// ════════════════════════════════════════════════════════════════════════════
// 10. ADMIN — Reenviar Correo de Confirmación Manualmente
// ════════════════════════════════════════════════════════════════════════════

export async function resendOrderConfirmationAction(
    orderId: string
): Promise<ActionState<{ success: boolean; message: string }>> {
    const session = await getSession();
    if (!session) return { ok: false, error: "No autorizado." };

    if (!orderId) return { ok: false, error: "ID de orden requerido." };

    try {
        const res = await orderService.resendConfirmationEmail(orderId);
        return { ok: true, data: res };
    } catch (err) {
        return toErrorState(err);
    }
}

// ════════════════════════════════════════════════════════════════════════════
// 11. ADMIN — Generar Boleta Electrónica (Nubefact / SUNAT)
// ════════════════════════════════════════════════════════════════════════════

export async function generateBoletaAction(
    orderId: string
): Promise<ActionState<OrderResponse>> {
    const session = await getSession();
    if (!session) return { ok: false, error: "No autorizado." };

    if (!orderId) return { ok: false, error: "ID de orden requerido." };

    try {
        const order = await orderService.generateBoleta(orderId);
        revalidatePath("/admin/orders-v2");
        revalidatePath(`/admin/orders-v2/${orderId}`);
        return { ok: true, data: order };
    } catch (err) {
        return toErrorState(err);
    }
}

// File: frontend/src/actions/order-actions.ts

export async function generateCreditNoteAction(
    orderId: string,
    reason: string
): Promise<ActionState<OrderResponse>> {
    const session = await getSession();
    if (!session) return { ok: false, error: "No autorizado." };

    try {
        const order = await orderService.generateCreditNote(orderId, reason);
        revalidatePath("/admin/orders-v2");
        revalidatePath(`/admin/orders-v2/${orderId}`);
        return { ok: true, data: order };
    } catch (err) {
        return toErrorState(err);
    }
}

export async function generateVoidAction(
    orderId: string,
    motivo: string
): Promise<ActionState<OrderResponse>> {
    const session = await getSession();
    if (!session) return { ok: false, error: "No autorizado." };

    try {
        const order = await orderService.generateVoid(orderId, motivo);
        revalidatePath("/admin/orders-v2");
        revalidatePath(`/admin/orders-v2/${orderId}`);
        return { ok: true, data: order };
    } catch (err) {
        return toErrorState(err);
    }
}

// ════════════════════════════════════════════════════════════════════════════
// 12. CHECK ESTADO DE ORDEN
// ════════════════════════════════════════════════════════════════════════════
