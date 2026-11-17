// File: backend/src/modules/page/page.router.ts
import { Router } from 'express';
import { authorizeAdmin } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { pageController } from './page.container';
import { CreatePageSchema, GetPagesSchema, PageIdParamSchema, PageSlugParamSchema, UpdatePageSchema } from './page.schema';

const router = Router();

// ── Público ───────────────────────────────────────────────────────────
router.get('/slug/:slug', validateRequest(PageSlugParamSchema), pageController.getBySlug);

// ── Administración ────────────────────────────────────────────────────
router.use(authorizeAdmin);

router.get('/admin', validateRequest(GetPagesSchema), pageController.getAll);
router.get('/:id', validateRequest(PageIdParamSchema), pageController.getById);
router.post('/', validateRequest(CreatePageSchema), pageController.create);
router.put('/:id', validateRequest(UpdatePageSchema), pageController.update);
router.delete('/:id', validateRequest(PageIdParamSchema), pageController.delete);

export default router;
