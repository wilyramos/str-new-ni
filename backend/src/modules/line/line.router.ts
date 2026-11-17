// File: backend/src/modules/line/line.router.ts
import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { lineController } from './line.container';
import {
    BrandIdParamSchema,
    CreateLineSchema,
    GetLinesSchema,
    LineIdParamSchema,
    LineSlugParamSchema,
    UpdateLineSchema,
} from './line.schema';

const router = Router();

// ── Públicas ──────────────────────────────────────────────────────────
router.get('/', validateRequest(GetLinesSchema), lineController.getAll);
router.get('/slug/:slug', validateRequest(LineSlugParamSchema), lineController.getBySlug);
router.get('/brand/:brandId', validateRequest(BrandIdParamSchema), lineController.getByBrand);

// ── Administración ────────────────────────────────────────────────────
router.post('/', authorizeAdminOrVendedor, validateRequest(CreateLineSchema), lineController.create);
router.put('/:id', authorizeAdminOrVendedor, validateRequest(UpdateLineSchema), lineController.update);
router.delete('/:id', authorizeAdminOrVendedor, validateRequest(LineIdParamSchema), lineController.delete);

export default router;
