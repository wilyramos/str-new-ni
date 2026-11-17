// File: backend/src/modules/section/section.router.ts
import { Router } from 'express';
import { authorizeAdmin } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { sectionController } from './section.container';
import {
    CreateSectionSchema,
    GetSectionsSchema,
    ReorderSectionsSchema,
    SectionIdParamSchema,
    SectionSlugParamSchema,
    UpdateSectionSchema,
} from './section.schema';

const router = Router();

// ── Públicas ──────────────────────────────────────────────────────────
router.get('/', sectionController.getActive);
router.get('/slug/:slug', validateRequest(SectionSlugParamSchema), sectionController.getBySlug);

// ── Administración ────────────────────────────────────────────────────
router.use(authorizeAdmin);

router.get('/admin', validateRequest(GetSectionsSchema), sectionController.getAll);
router.post('/', validateRequest(CreateSectionSchema), sectionController.create);
router.patch('/reorder', validateRequest(ReorderSectionsSchema), sectionController.reorder);
router.get('/:id', validateRequest(SectionIdParamSchema), sectionController.getById);
router.put('/:id', validateRequest(UpdateSectionSchema), sectionController.update);
router.delete('/:id', validateRequest(SectionIdParamSchema), sectionController.delete);

export default router;
