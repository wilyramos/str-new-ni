import { Router } from 'express';
import { body, query } from 'express-validator';
import { handleInputErrors } from '../middleware/validate.middleware';
import { authenticate, isAdminOrVendedor } from '../middleware/auth.middleware';
import { PurchaseController } from '../controllers/PurchaseController';


const router = Router();

router.use(authenticate, isAdminOrVendedor);

router.post('/',
    body('proveedor').notEmpty().withMessage('Proveedor es requerido'),
    body('items').isArray({ min: 1 }).withMessage('Debe haber al menos un item en la compra'),

    handleInputErrors,
    PurchaseController.createPurchase
);

router.get('/',
   

    handleInputErrors,
    PurchaseController.getPurchases
);


router.get('/:id', PurchaseController.getPurchase);


export default router;