// File: backend/src/modules/sliderbanner/sliderbanner.router.ts
import { Router } from 'express';
import { authorizeAdmin } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { sliderBannerController } from './slider-banner.container';
import {
    BannerIdParamSchema,
    CreateBannerSchema,
    GetBannersSchema,
    ReorderBannersSchema,
    UpdateBannerSchema,
} from './slider-banner.schema';

const router = Router();

// ── Público ───────────────────────────────────────────────────────────
router.get('/active', sliderBannerController.getActive);

// ── Administración ────────────────────────────────────────────────────
router.use(authorizeAdmin);

router.get('/', validateRequest(GetBannersSchema), sliderBannerController.getAll);
router.post('/', validateRequest(CreateBannerSchema), sliderBannerController.create);
router.patch('/reorder', validateRequest(ReorderBannersSchema), sliderBannerController.reorder);
router.get('/:id', validateRequest(BannerIdParamSchema), sliderBannerController.getById);
router.put('/:id', validateRequest(UpdateBannerSchema), sliderBannerController.update);
router.patch('/:id/toggle', validateRequest(BannerIdParamSchema), sliderBannerController.toggleActive);
router.delete('/:id', validateRequest(BannerIdParamSchema), sliderBannerController.delete);

export default router;
