import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import {
    processSale,
    getSales,
    createQuote,
    convertQuote,
    getQuotes,
    downloadTicket,
    refundSale,
    exportSalesReport,
    getById
} from './sale.controller';

const router = Router();

// POS / panel: solo personal autenticado
router.use(authorizeAdminOrVendedor);

// --- OPERACIONES DE VENTA ---
router.post('/', processSale);           // Crear venta real
router.get('/', getSales);               // <-- Faltaba esta ruta para el listado/filtros
router.get('/export', exportSalesReport); // Reporte CSV
router.get('/:id/ticket', downloadTicket); // PDF
router.get('/:id', getById);
// --- OPERACIONES DE PROFORMAS ---
router.post('/quote', createQuote);
router.get('/quotes', getQuotes);
router.post('/:id/convert', convertQuote);
router.post('/:id/refund', refundSale);

export default router;