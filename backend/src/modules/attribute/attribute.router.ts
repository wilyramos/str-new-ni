// File: backend/src/modules/attribute/attribute.router.ts
import { Router } from 'express';
import { attributeController } from './attribute.controller';
import { authorizeAdmin } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { CreateAttributeSchema, UpdateAttributeSchema, AttributeIdParamSchema } from './attribute.schema';

const router = Router();

// Público: listado para formularios de categoría y de producto
router.get('/', attributeController.list);

// Administración
router.use(authorizeAdmin);

router.get('/:id', validateRequest(AttributeIdParamSchema), attributeController.getById);
router.post('/', validateRequest(CreateAttributeSchema), attributeController.create);
router.put('/:id', validateRequest(UpdateAttributeSchema), attributeController.update);
router.delete('/:id', validateRequest(AttributeIdParamSchema), attributeController.delete);

export default router;
