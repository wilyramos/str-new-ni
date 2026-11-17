import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { getDashboardStats } from './report.controller'; // Ajusta la ruta de importación
// Nota: Si creaste una carpeta módulos/report, sería:
// import { getDashboardStats } from '../modules/reports/report.controller';

const router = Router();

// POS / panel: solo personal autenticado
router.use(authorizeAdminOrVendedor);

// Endpoint: GET /api/reports/v2/stats
router.get('/stats', getDashboardStats);

export default router;