// File: backend/src/modules/reports/report.router.ts
import { Router } from 'express';
import { authorizeAdminOrVendedor, isAdmin } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { reportController } from './report.container';
import { DashboardStatsSchema, OverviewSchema } from './report.schema';

const router = Router();

// POS / panel: solo personal autenticado
router.use(authorizeAdminOrVendedor);

// GET /api/reports/v3/stats?period=today|week|month
router.get('/stats', validateRequest(DashboardStatsSchema), reportController.getDashboardStats);

// GET /api/reports/v3/overview?days=7|30|90 — resumen del panel /admin (solo administrador)
router.get('/overview', isAdmin, validateRequest(OverviewSchema), reportController.getOverview);

export default router;
