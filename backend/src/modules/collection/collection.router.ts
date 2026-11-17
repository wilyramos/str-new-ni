// File: backend/src/modules/collection/collection.router.ts
import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { collectionController } from './collection.container';
import {
    AddProductsSchema,
    CollectionIdParamSchema,
    CreateCollectionSchema,
    GetCollectionBySlugSchema,
    GetCollectionProductsSchema,
    GetCollectionsSchema,
    RemoveProductSchema,
    ReorderCollectionsSchema,
    UpdateCollectionSchema,
} from './collection.schema';

const router = Router();

// ── Públicas (tienda) ─────────────────────────────────────────────────
router.get('/public/homepage', collectionController.getHomepageSections);
router.get('/public/promotions', collectionController.getActivePromotions);
router.get('/public/active', collectionController.getActive);
router.get('/public/:slug', validateRequest(GetCollectionBySlugSchema), collectionController.getPublicBySlug);

// ── Gestión comercial ─────────────────────────────────────────────────
router.use(authorizeAdminOrVendedor);

router.get('/', validateRequest(GetCollectionsSchema), collectionController.getAll);
router.post('/', validateRequest(CreateCollectionSchema), collectionController.create);
router.put('/reorder/general', validateRequest(ReorderCollectionsSchema), collectionController.reorder);
router.put('/reorder/homepage', validateRequest(ReorderCollectionsSchema), collectionController.reorderHomepage);
router.get('/:id', validateRequest(CollectionIdParamSchema), collectionController.getById);
router.put('/:id', validateRequest(UpdateCollectionSchema), collectionController.update);
router.delete('/:id', validateRequest(CollectionIdParamSchema), collectionController.delete);

router.post('/:id/products', validateRequest(AddProductsSchema), collectionController.addProducts);
router.delete('/:id/products/:productId', validateRequest(RemoveProductSchema), collectionController.removeProduct);
router.get('/:id/products/list', validateRequest(GetCollectionProductsSchema), collectionController.getProducts);

export default router;
