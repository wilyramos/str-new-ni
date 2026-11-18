/*  
    File: frontend/src/actions/sale-actions.ts 
    @Author: whramos 
    @Date: 11-04-2024
    @Last Modified by: whramos
    @Last Modified time: 2026-05-15
*/

"use server";

import { revalidatePath } from "next/cache";
import { apiServerClient } from "@/infrastructure/api/api-server-client";
import {
    createSaleSchema,
    CreateSalePayload,
    Sale
} from "@/features/sale/schemas/sale.schema";

/**
 * Estado para los formularios de acciones (Type-Safe)
 */
export type SaleActionState = {
    success: boolean;
    message: string;
    errors?: Record<string, string[]>;
    data?: Sale;
};

/**
 * 1. PROCESAR VENTA FINAL (COMPLETED)
 */
export async function createSaleAction(
    _prevState: SaleActionState,
    payload: CreateSalePayload
): Promise<SaleActionState> {
    const validated = createSaleSchema.safeParse(payload);

    if (!validated.success) {
        return {
            success: false,
            message: "Datos de venta inválidos",
            errors: validated.error.flatten().fieldErrors,
        };
    }

    try {
        const res = await apiServerClient<{ success: boolean; data: Sale; message: string }>(
            "/sales/v3",
            {
                method: "POST",
                body: JSON.stringify(validated.data),
            }
        );

        if (res.success) {
            revalidatePath("/inventory");
            revalidatePath("/sales");
            revalidatePath("/terminal");

            return {
                success: true,
                message: res.message,
                data: res.data
            };
        }

        return { success: false, message: res.message };

    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : "Error crítico al procesar venta";
        return { success: false, message: msg };
    }
}

/**
 * 2. GENERAR PROFORMA (QUOTE)
 */
export async function createQuoteAction(
    _prevState: SaleActionState,
    payload: CreateSalePayload
): Promise<SaleActionState> {
    try {
        const res = await apiServerClient<{ success: boolean; data: Sale; message: string }>(
            "/sales/v3/quotes",
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );

        if (res.success) {
            revalidatePath("/sales/quotes");
            return {
                success: true,
                message: "Proforma generada correctamente",
                data: res.data
            };
        }

        return { success: false, message: res.message };
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : "Error al crear proforma";
        return { success: false, message: msg };
    }
}

/**
 * 3. CONVERTIR PROFORMA A VENTA (El "Botón Mágico")
 */
export async function convertQuoteAction(
    quoteId: string,
    paymentMethod: string
): Promise<SaleActionState> {
    try {
        const res = await apiServerClient<{ success: boolean; data: Sale; message: string }>(
            `/sales/v3/quotes/${quoteId}/convert`,
            {
                method: "POST",
                body: JSON.stringify({ paymentMethod }),
            }
        );

        if (res.success) {
            revalidatePath("/inventory");
            revalidatePath("/sales");
            return {
                success: true,
                message: "Venta concretada desde proforma",
                data: res.data
            };
        }

        return { success: false, message: res.message };
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : "Error en conversión";
        return { success: false, message: msg };
    }
}

/**
 * 4. ANULAR VENTA (REFUND)
 */
export async function refundSaleAction(
    saleId: string,
    reason: string
): Promise<SaleActionState> {
    try {
        const res = await apiServerClient<{ success: boolean; message: string; data: Sale }>(
            `/sales/v3/${saleId}/refund`,
            {
                method: "POST",
                body: JSON.stringify({ reason }),
            }
        );

        if (res.success) {
            revalidatePath("/inventory");
            revalidatePath("/sales");
            return {
                success: true,
                message: res.message,
                data: res.data
            };
        }

        return { success: false, message: res.message };
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : "Error al anular venta";
        return { success: false, message: msg };
    }
}

/**
    Detalles completo de una venta
*/

export async function getSaleDetailsAction(
    saleId: string
): Promise<SaleActionState> {
    try {
        // Intersección de tipos para soportar si el backend responde { sale: Sale } o el objeto Sale directo
        const res = await apiServerClient<{ data?: Sale | null }>(
            `/sales/v3/${saleId}`,
            {
                method: "GET",
            }
        );

        const saleData = res?.data ?? null;

        if (saleData) {
            return {
                success: true,
                message: "Detalles de venta obtenidos correctamente",
                data: saleData
            };
        }

        return { success: false, message: "No se encontraron datos para esta venta" };
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : "Error al obtener los detalles de la venta";
        return { success: false, message: msg };
    }
}