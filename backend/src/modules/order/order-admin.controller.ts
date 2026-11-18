// backend/src/modules/orders-v3/order-admin.controller.ts
// Handlers HTTP de administración de órdenes (trasladados desde modules/order/order.controller.ts).
// File: backend/src/modules/order/order.controller.ts

import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { orderAdminService as orderService } from './order-admin.service';
import { OrderStatus } from '../../models/order.model';
import { AppError } from '../../utils/app-error';
import { generateOrdersPDF, DocumentType, PageFormat } from '../../documents/packing-slip.generator';
import { generateShippingLabelsPDF } from '../../documents/shipping-label.generator';

// ── Helpers ──────────────────────────────────────────────────────────────────

function sendSuccess(res: Response, data: unknown, meta?: unknown): void {
    res.status(200).json({ ok: true, data, ...(meta && { meta }) });
}

function handleValidation(req: Request, res: Response): boolean {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(422).json({ ok: false, errors: errors.array() });
        return false;
    }
    return true;
}

// ── Controllers ───────────────────────────────────────────────────────────────


export const orderAdminController = {
    async cancelOrder(req: Request, res: Response): Promise<void> {
        const userId = (req as any).user?.id;
        const role = (req as any).user?.rol;
        const { reason } = req.body;

        const existing = await orderService.getOrderById(req.params.id);
        if (!existing) throw new AppError('Orden no encontrada.', 404);

        if (role !== 'administrador' && String((existing as any).user) !== String(userId)) {
            throw new AppError('No tienes permiso para cancelar esta orden.', 403);
        }

        try {
            const executor = role === 'administrador' ? `admin_${userId}` : userId;
            const order = await orderService.cancelOrder(req.params.id, executor, reason);
            sendSuccess(res, order);
        } catch (error: any) {
            throw new AppError(error.message, 400);
        }
    },

    // ── Admin ─────────────────────────────────────────────────────────────────

    /**
     * GET /orders/admin/all
     */

    async assignTracking(req: Request, res: Response): Promise<void> {
        if (!handleValidation(req, res)) return;
        const adminId = (req as any).user?.id;
        const { trackingNumber } = req.body;

        try {
            const order = await orderService.assignTracking(req.params.id, trackingNumber, `admin_${adminId}`);
            if (!order) throw new AppError('Orden no encontrada.', 404);
            sendSuccess(res, order);
        } catch (error: any) {
            throw new AppError(error.message, 400);
        }
    },

    /**
     * PATCH /orders/admin/:id/refund
     */

    async refundOrder(req: Request, res: Response): Promise<void> {
        const adminId = (req as any).user?.id;
        const { reason } = req.body;
        try {
            const order = await orderService.refundOrder(req.params.id, `admin_${adminId}`, reason);
            if (!order) throw new AppError('Orden no encontrada.', 404);
            sendSuccess(res, order);
        } catch (error: any) {
            throw new AppError(error.message, 400);
        }
    },

    /**
     * PATCH /orders/admin/:id/notes
     */

    async updateNote(req: Request, res: Response): Promise<void> {
        if (!handleValidation(req, res)) return;
        const order = await orderService.updateNote(req.params.id, req.body.notes);
        if (!order) throw new AppError('Orden no encontrada.', 404);
        sendSuccess(res, order);
    },

    /**
     * GET /orders/admin/stats
     * Estadísticas rápidas
     */

    async getStats(req: Request, res: Response): Promise<void> {
        const { from, to } = req.query;
        const stats = await orderService.getStats({
            from: from as string | undefined,
            to: to as string | undefined,
        });
        sendSuccess(res, stats);
    },

    // ── Webhooks ──────────────────────────────────────────────────────────────

    /**
     */

    async generatePDF(req: Request, res: Response): Promise<void> {
        const { orderIds, type = 'packing_slip', format = 'A4' } = req.body;

        if (!Array.isArray(orderIds) || orderIds.length === 0) {
            throw new AppError('Debe proporcionar al menos un ID de orden.', 400);
        }

        const validTypes: DocumentType[] = ['packing_slip', 'sale_note', 'shipping_label'];
        const validFormats: PageFormat[] = ['A4', 'thermal_80mm'];

        if (!validTypes.includes(type)) {
            throw new AppError('Tipo de documento inválido.', 400);
        }

        if (!validFormats.includes(format)) {
            throw new AppError('Formato de página inválido.', 400);
        }

        const orders = await orderService.getOrdersByIds(orderIds);
        if (orders.length === 0) {
            throw new AppError('No se encontraron órdenes para procesar.', 404);
        }

        if (type === 'shipping_label') {
            await generateShippingLabelsPDF(orders, res);
            return;
        }

        await generateOrdersPDF(orders, res, { type, format });
    },

    /**
     * POST /orders/v2/admin/:id/resend-email
     * Reenvía manualmente el correo de confirmación de pedido al cliente.
     */

    async resendConfirmationEmail(req: Request, res: Response): Promise<void> {
        const { id } = req.params;
        const result = await orderService.resendOrderConfirmationEmail(id);
        sendSuccess(res, result);
    },

    /**
     * POST /orders/v2/admin/:id/generate-boleta
     * Genera la boleta electrónica de venta en SUNAT vía Nubefact.
     */

    async generateBoleta(req: Request, res: Response): Promise<void> {
        const { id } = req.params;
        const adminId = (req as any).user?.id;
        const order = await orderService.generateBoleta(id, `admin_${adminId}`);
        sendSuccess(res, order);
    },

    async generateCreditNote(req: Request, res: Response): Promise<void> {
        const { id } = req.params;
        const { reason } = req.body;
        const adminId = (req as any).user?.id;
        const order = await orderService.generateCreditNote(id, reason, `admin_${adminId}`);
        sendSuccess(res, order);
    },

    async generateVoid(req: Request, res: Response): Promise<void> {
        const { id } = req.params;
        const { motivo } = req.body;
        const adminId = (req as any).user?.id;
        const order = await orderService.generateVoid(id, motivo, `admin_${adminId}`);
        sendSuccess(res, order);
    },

    async updateOrderStatus(req: Request, res: Response): Promise<void> {
        if (!handleValidation(req, res)) return;
        const adminId = (req as any).user?.id;
        const { status, reason } = req.body;

        try {
            const order = await orderService.updateOrderStatus(req.params.id, status, `admin_${adminId}`, reason);
            if (!order) throw new AppError('Orden no encontrada.', 404);
            sendSuccess(res, order);
        } catch (error: any) {
            throw new AppError(error.message, 400);
        }
    },

    /**
     * PATCH /orders/admin/:id/tracking
     */
};
