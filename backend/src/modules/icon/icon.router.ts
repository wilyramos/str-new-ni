// File: backend/src/modules/icon/icon.router.ts
import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { iconController } from './icon.container';
import { CreateIconSchema, IconIdParamSchema, ListIconsSchema, UpdateIconSchema } from './icon.schema';

const router = Router();

// Catálogo de íconos: solo personal autenticado
router.use(authorizeAdminOrVendedor);

router.get('/', validateRequest(ListIconsSchema), iconController.list);
router.get('/:id', validateRequest(IconIdParamSchema), iconController.getOne);
router.post('/', validateRequest(CreateIconSchema), iconController.create);
router.put('/:id', validateRequest(UpdateIconSchema), iconController.update);
router.delete('/:id', validateRequest(IconIdParamSchema), iconController.delete);

export default router;
