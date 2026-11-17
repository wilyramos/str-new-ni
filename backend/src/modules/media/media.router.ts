// File: backend/src/modules/media/media.router.ts
import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { mediaController } from './media.container';
import { ListMediaSchema, MediaIdParamSchema, RegisterMediaSchema, SignUploadSchema } from './media.schema';

const router = Router();

// Biblioteca de medios: solo personal autenticado
router.use(authorizeAdminOrVendedor);

router.post('/upload', mediaController.upload); // multipart: se valida en el controlador
router.post('/sign-upload', validateRequest(SignUploadSchema), mediaController.signUpload);
router.post('/register', validateRequest(RegisterMediaSchema), mediaController.register);
router.get('/', validateRequest(ListMediaSchema), mediaController.list);
router.get('/:id', validateRequest(MediaIdParamSchema), mediaController.getOne);
router.delete('/:id', validateRequest(MediaIdParamSchema), mediaController.delete);

export default router;
