// File: backend/src/modules/purchase/purchase.router.ts
import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { purchaseController } from './purchase.container';
import { CreatePurchaseSchema, GetPurchasesSchema, PurchaseIdParamSchema } from './purchase.schema';

const router = Router();

// Compras: solo personal autenticado
router.use(authorizeAdminOrVendedor);

router.post('/', validateRequest(CreatePurchaseSchema), purchaseController.create);
router.get('/', validateRequest(GetPurchasesSchema), purchaseController.getAll);
router.get('/:id', validateRequest(PurchaseIdParamSchema), purchaseController.getById);

export default router;
