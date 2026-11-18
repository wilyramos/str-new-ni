import { Router } from 'express';
import { orderController } from './order.controller';
import { authorizeAdmin, isAdmin, isAdminOrVendedor } from '../../middleware/auth.middleware';
import { authenticate } from '../../middleware/auth.middleware';
// Operaciones de administración: handlers del módulo de órdenes, con validadores propios
import { orderAdminController as adminOrderController } from './order-admin.controller';
import { orderReportsController } from './order-reports.controller';
import { orderAdminService } from './order-admin.service';
import {
    validateMongoId,
    validateTrackingUpdate,
    validateNoteUpdate,
    validateCancelOrder,
    validateRefundOrder
} from './order-admin.validators';
import { validateRequest, handleInputErrors } from '../../middleware/validate.middleware';
import {
    CreateOrderDTOSchema,
    ChargeOrderSchema,
    UpdateOrderStatusSchema,
    GetOrderByIdSchema,
    GetOrderByNumberSchema,
    OrderFiltersQuerySchema
} from './order.schema';

const router = Router();

// ============================================================================
// ── 1. RUTAS PÚBLICAS / CLIENTE (Checkout)
// ============================================================================

// Inicia checkout, valida stock y genera el culqiOrderId
router.post(
    '/checkout',
    validateRequest(CreateOrderDTOSchema),
    orderController.checkout
);

router.get(
    '/my-orders',
    authenticate,
    orderController.getMyOrders
);

// Procesa el cargo mediante tarjeta o Yape usando el token generado en el frontend
router.post(
    '/:id/charge',
    validateRequest(ChargeOrderSchema),
    orderController.charge
);

// Consulta para las vistas de confirmación (/checkout/success o /checkout/pending)
router.get(
    '/number/:orderNumber',
    validateRequest(GetOrderByNumberSchema),
    orderController.getByNumber
);

// PDF de la orden y etiqueta de envío (admin y vendedor)
router.get('/:id/pdf', authenticate, isAdminOrVendedor, validateMongoId, handleInputErrors, orderReportsController.generateOrderPDF);
router.get('/:id/shipping-label', authenticate, isAdminOrVendedor, validateMongoId, handleInputErrors, orderReportsController.generateShippingLabelPDF);

// Cancelación: el cliente cancela su propia orden; el admin puede cancelar cualquiera
router.patch('/:id/cancel', authenticate, validateCancelOrder, handleInputErrors, adminOrderController.cancelOrder);

// Notas internas: admin y vendedor
router.patch('/admin/:id/notes', authenticate, isAdminOrVendedor, validateNoteUpdate, handleInputErrors, adminOrderController.updateNote);

// ============================================================================
// ── 2. RUTAS PROTEGIDAS (Panel Admin)
// ============================================================================

router.use(authorizeAdmin);

router.get(
    '/',
    validateRequest(OrderFiltersQuerySchema),
    orderController.getAll
);

router.get(
    '/:id',
    validateRequest(GetOrderByIdSchema),
    orderController.getById
);

router.patch(
    '/:id/status',
    validateRequest(UpdateOrderStatusSchema),
    orderController.updateStatus
);

// Operaciones administrativas (misma lógica y formas de respuesta que /orders/v2)
router.get('/admin/stats', isAdmin, adminOrderController.getStats);
router.post('/admin/generate-pdf', adminOrderController.generatePDF);
router.patch('/admin/:id/tracking', validateMongoId, validateTrackingUpdate, handleInputErrors, adminOrderController.assignTracking);
router.patch('/admin/:id/refund', validateMongoId, validateRefundOrder, handleInputErrors, adminOrderController.refundOrder);
router.post('/admin/:id/resend-email', validateMongoId, handleInputErrors, adminOrderController.resendConfirmationEmail);
router.post('/admin/:id/generate-boleta', validateMongoId, handleInputErrors, adminOrderController.generateBoleta);
router.post('/admin/:id/generate-credit-note', validateMongoId, handleInputErrors, adminOrderController.generateCreditNote);
router.post('/admin/:id/generate-void', validateMongoId, handleInputErrors, adminOrderController.generateVoid);

// Reportes (admin)
router.get('/admin/reports/sales-summary', isAdmin, orderReportsController.getSummaryOrders);
router.get('/admin/reports/sales-over-time', isAdmin, orderReportsController.getOrdersOverTime);
router.get('/admin/reports/orders-by-status', isAdmin, orderReportsController.getReportOrdersByStatus);
router.get('/admin/reports/orders-by-payment-method', isAdmin, orderReportsController.getReportOrdersByMethodPayment);
router.get('/admin/reports/orders-by-city', isAdmin, orderReportsController.getReportOrdersByCity);

// Limpieza de órdenes vencidas (admin)
router.post('/admin/cleanup-expired', isAdmin, async (_req, res, next) => {
    try {
        const result = await orderAdminService.cancelExpiredOrders(24);
        res.status(200).json({ success: true, ...result });
    } catch (error) {
        next(error);
    }
});

export default router;