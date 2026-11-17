// File: backend/src/modules/advertisement/advertisement.router.ts
import { Router } from 'express';
import { authorizeAdmin } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { advertisementController } from './advertisement.container';
import { AdIdParamSchema, CreateAdSchema, GetAdsSchema, UpdateAdSchema } from './advertisement.schema';

const router = Router();

// ── Público ───────────────────────────────────────────────────────────
router.get('/active', advertisementController.getActive);

// ── Administración ────────────────────────────────────────────────────
router.use(authorizeAdmin);

router.get('/admin', validateRequest(GetAdsSchema), advertisementController.getAll);
router.get('/:id', validateRequest(AdIdParamSchema), advertisementController.getById);
router.post('/', validateRequest(CreateAdSchema), advertisementController.create);
router.put('/:id', validateRequest(UpdateAdSchema), advertisementController.update);
router.delete('/:id', validateRequest(AdIdParamSchema), advertisementController.delete);

export default router;
