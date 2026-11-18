import { Router } from 'express';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { ProductRepository } from './repositories/product.repository';
import { body, query } from 'express-validator';
import { validateRequest, handleInputErrors } from '../../middleware/validate.middleware';
import { searchAdminSchema } from './product.schema';
import { authorizeAdmin, authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { CatalogService } from './catalog/catalog.service';
import { CatalogController } from './catalog/catalog.controller';
import { ProductAdminService } from './product-admin.service';
import { ProductAdminController } from './product-admin.controller';
import { createProductValidators } from './product.validators';
import { ProductMediaService } from './product-media.service';
import { ProductMediaController } from './product-media.controller';

const router = Router();

const productRepository = new ProductRepository();
const productService = new ProductService(productRepository);
const productController = new ProductController(productService);
const catalogController = new CatalogController(new CatalogService(productRepository));
const adminController = new ProductAdminController(new ProductAdminService(productRepository));

// Gestión de productos (admin y vendedor leen; solo admin escribe)
router.get('/', authorizeAdminOrVendedor, adminController.list);
router.post('/', authorizeAdmin, createProductValidators, handleInputErrors, adminController.create);
router.put('/:id', authorizeAdmin, adminController.update);

// Imágenes (solo admin)
const mediaController = new ProductMediaController(new ProductMediaService(productRepository));
router.post('/:id/upload-images', authorizeAdmin, mediaController.uploadToProduct);
router.post('/upload-images', authorizeAdmin, mediaController.uploadWebp);

// Rutas específicas primero
router.get(
    '/admin/search',
    authorizeAdmin,
    validateRequest(searchAdminSchema),
    productController.searchAdmin
);

// Administración (detalle con costo: admin y vendedor; escrituras: solo admin)
router.get('/admin/:id', authorizeAdminOrVendedor, productController.adminGetById);
router.delete('/:id', authorizeAdmin, productController.remove);
router.put(
    '/:id/status',
    authorizeAdmin,
    [body('isActive').isBoolean().withMessage('Status must be a boolean')],
    handleInputErrors,
    productController.setStatus
);

// Lecturas de catálogo (públicas)
router.get('/new', productController.getNew);
router.get('/destacados/all', productController.getDestacados);
router.get('/frontpage/all', productController.getFrontPage);
router.get('/all/slug', productController.getAllSlugs);
router.get('/brand/:brandSlug', productController.getByBrandSlug);
router.get('/slug/:slug', productController.getBySlug);

// Catálogo (públicos)
router.get('/mainpage', catalogController.getMainPage);
router.get('/newarrivals/all', catalogController.getNewArrivals);
router.get('/offers/all', catalogController.getOffers);
router.get('/catalog/resolve', catalogController.getCatalogBySlugs);
router.get('/collections/:slug/catalog', catalogController.getCatalogByCollectionSlug);
router.get('/filter', productController.getByFilter);

// Personal: POS, escáner, lote y búsqueda (admin y vendedor)
router.get('/pos', authorizeAdminOrVendedor, productController.getPos);
router.get('/barcode/:code', authorizeAdminOrVendedor, productController.getByBarcode);
router.post('/batch', authorizeAdminOrVendedor, productController.getBatch);
router.get('/staff/search', authorizeAdminOrVendedor, productController.searchStaff);

// Relacionados (públicos)
router.get('/:slug/related', productController.getRelated);

// Búsquedas (públicas)
router.get('/list', productController.searchList);
router.get('/search', productController.searchProducts);
router.get(
    '/searchindex',
    [query('query').isString().withMessage('Query must be a string')],
    handleInputErrors,
    productController.searchIndex
);

// Ruta dinámica al final (Pública para que el carrito/favoritos la puedan leer)
router.get('/:id', productController.getById);

export default router;