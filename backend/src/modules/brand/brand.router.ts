// File: backend/src/modules/brand/brand.router.ts
import { Router } from 'express';
import { authorizeAdmin } from '../../middleware/auth.middleware';
import upload from '../../middleware/upload.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { brandController } from './brand.container';
import { BrandSlugParamSchema, CreateBrandSchema, UpdateBrandSchema } from './brand.schema';

const router = Router();

// ── Públicas ──────────────────────────────────────────────────────────
router.get('/', brandController.getAll);
router.get('/active', brandController.getActive);
router.get('/slug/:slug', validateRequest(BrandSlugParamSchema), brandController.getBySlug);

// ── Administración ────────────────────────────────────────────────────
router.post('/', authorizeAdmin, validateRequest(CreateBrandSchema), brandController.create);
router.post('/upload-image', authorizeAdmin, upload.single('file'), brandController.uploadImage);
router.put('/:id', authorizeAdmin, validateRequest(UpdateBrandSchema), brandController.update);

export default router;
