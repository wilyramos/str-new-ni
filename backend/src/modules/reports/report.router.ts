// File: backend/src/modules/reports/report.router.ts
import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { reportController } from './report.container';
import { DashboardStatsSchema } from './report.schema';

const router = Router();

// POS / panel: solo personal autenticado
router.use(authorizeAdminOrVendedor);

// GET /api/reports/v2/stats?period=today|week|month
router.get('/stats', validateRequest(DashboardStatsSchema), reportController.getDashboardStats);

export default router;
