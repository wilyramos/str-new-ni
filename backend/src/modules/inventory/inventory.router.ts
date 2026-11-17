// File: backend/src/modules/inventory/inventory.router.ts

import { Router } from 'express';
import { authorizeAdmin } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { inventoryController } from './inventory.container';
import { AdjustStockSchema, GetInventoryLogsSchema, GetInventorySchema } from './inventory.schema';

const router = Router();

// Todo el inventario es exclusivo de administradores
router.use(authorizeAdmin);

router.get('/', validateRequest(GetInventorySchema), inventoryController.getInventory);
router.get('/logs', validateRequest(GetInventoryLogsSchema), inventoryController.getInventoryLogs);
router.patch('/adjust', validateRequest(AdjustStockSchema), inventoryController.adjustStock);

export default router;
