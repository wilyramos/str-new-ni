import { Router } from 'express';
import { body, query } from 'express-validator';
import { ProductController } from '../controllers/ProductController';
import { handleInputErrors } from '../middleware/validate.middleware';
import { authenticate, isAdmin, isAdminOrVendedor } from '../middleware/auth.middleware';

const router = Router();


// todo: generar un nuevo create con validacione y validar con el middleware


// Get new products



// Get products by SLUG




// uploadImage Product
router.post('/:id/upload-images',
    authenticate, isAdmin,
    ProductController.uploadImagesToProduct
);

// uploadImage Cloudinary
router.post('/upload-images',
    authenticate, isAdmin,
    ProductController.uploadImageCloudinary
);











export default router;  