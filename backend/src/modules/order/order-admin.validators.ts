// backend/src/modules/orders-v3/order-admin.validators.ts
// Validaciones de las operaciones de administración de órdenes (estado, tracking, notas, reembolso).
import { body, param } from 'express-validator';

export const validateMongoId = param('id').isMongoId().withMessage('ID de orden inválido');


export const validateStatusUpdate = [
    validateMongoId,
    body('status')
        .isIn([
            'awaiting_payment',
            'processing',
            'shipped',
            'delivered',
            'canceled',
            'paid_but_out_of_stock',
        ])
        .withMessage('Estado inválido'),
    body('reason').trim().notEmpty().withMessage('El motivo de auditoría es obligatorio para actualizar el estado')
];

export const validateTrackingUpdate = [
    validateMongoId,
    body('trackingNumber').trim().notEmpty().withMessage('El número de tracking es requerido'),
];

export const validateNoteUpdate = [
    validateMongoId,
    body('notes')
        .trim()
        .notEmpty().withMessage('La nota no puede estar vacía')
        .isLength({ max: 300 }).withMessage('La nota no puede superar los 300 caracteres'),
];

export const validateCancelOrder = [
    validateMongoId,
    body('reason').trim().notEmpty().withMessage('Debe especificar un motivo formal para la cancelación')
];

export const validateRefundOrder = [
    validateMongoId,
    body('reason').trim().notEmpty().withMessage('Debe especificar el motivo del reembolso para los registros contables')
];
