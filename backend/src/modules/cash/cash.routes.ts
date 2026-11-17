import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { getStatus, open, close, addMovement, getSummary, getMovements } from './cash.controller';

const router = Router();

// POS / panel: solo personal autenticado
router.use(authorizeAdminOrVendedor);

router.get('/status', getStatus);
router.post('/open', open);
router.post('/movement', addMovement);
router.post('/close', close);

router.get('/summary/:shiftId', getSummary);

router.get('/movements/:shiftId', getMovements);
export default router;