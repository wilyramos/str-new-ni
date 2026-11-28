// File: backend/src/modules/store-settings/store-settings.router.ts
import { Router } from 'express';
import { authorizeAdmin } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { storeSettingsController } from './store-settings.container';
import { UpdateStoreSettingsSchema } from './store-settings.schema';

const router = Router();

// ── Público: la tienda se pinta con esta configuración ────────────────
router.get('/', storeSettingsController.get);

// ── Administración ────────────────────────────────────────────────────
router.put('/', authorizeAdmin, validateRequest(UpdateStoreSettingsSchema), storeSettingsController.update);

export default router;
