// File: backend/src/modules/sale/sale.router.ts
import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { saleController } from './sale.container';
import {
    ConvertQuoteSchema,
    CreateQuoteSchema,
    CreateSaleSchema,
    RefundSaleSchema,
    SaleExportQuerySchema,
    SaleHistoryQuerySchema,
    SaleIdParamSchema,
    SalesRangeQuerySchema,
    TopProductsQuerySchema,
} from './sale.schema';

const router = Router();

// POS y panel: solo personal autenticado
router.use(authorizeAdminOrVendedor);

// ── Reportes (antes de /:id) ──────────────────────────────────────────
router.get('/reports/periods', validateRequest(SalesRangeQuerySchema), saleController.periodReport);
router.get('/reports/summary', validateRequest(SalesRangeQuerySchema), saleController.summary);
router.get('/reports/top-products', validateRequest(TopProductsQuerySchema), saleController.topProducts);
router.get('/reports/vendors', validateRequest(SalesRangeQuerySchema), saleController.vendorReport);

// ── Proformas ─────────────────────────────────────────────────────────
router.get('/quotes', saleController.getQuotes);
router.post('/quotes', validateRequest(CreateQuoteSchema), saleController.createQuote);
router.post('/quotes/:id/convert', validateRequest(ConvertQuoteSchema), saleController.convert);

// ── Ventas ────────────────────────────────────────────────────────────
router.get('/export', validateRequest(SaleExportQuerySchema), saleController.exportCsv);
router.get('/', validateRequest(SaleHistoryQuerySchema), saleController.getAll);
router.post('/', validateRequest(CreateSaleSchema), saleController.create);
router.get('/:id', validateRequest(SaleIdParamSchema), saleController.getById);
router.get('/:id/ticket', validateRequest(SaleIdParamSchema), saleController.ticket);
router.get('/:id/pdf', validateRequest(SaleIdParamSchema), saleController.pdf);
router.post('/:id/refund', validateRequest(RefundSaleSchema), saleController.refund);

export default router;
