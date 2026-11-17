// File: backend/src/modules/cash/cash.router.ts
import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { cashController } from './cash.container';
import {
    AddMovementSchema,
    CloseShiftSchema,
    OpenShiftSchema,
    ShiftIdParamSchema,
} from './cash.schema';

const router = Router();

// POS / panel: solo personal autenticado
router.use(authorizeAdminOrVendedor);

router.get('/status', cashController.getStatus);
router.post('/open', validateRequest(OpenShiftSchema), cashController.open);
router.post('/movement', validateRequest(AddMovementSchema), cashController.addMovement);
router.post('/close', validateRequest(CloseShiftSchema), cashController.close);
router.get('/summary/:shiftId', validateRequest(ShiftIdParamSchema), cashController.getSummary);
router.get('/movements/:shiftId', validateRequest(ShiftIdParamSchema), cashController.getMovements);

export default router;
