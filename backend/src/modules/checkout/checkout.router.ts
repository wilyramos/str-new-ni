import { Router } from 'express';
import { checkoutController } from './checkout.controller';
import { optionalAuthenticate } from '../../middleware/auth.middleware';
import { Request, Response, NextFunction } from 'express';

const router = Router();

// Ruta: POST /api/checkout/v3/process-payment-culqi
router.post(
    '/process-payment-culqi',
    optionalAuthenticate,
    checkoutController.processPaymentCulqi
);

export default router;