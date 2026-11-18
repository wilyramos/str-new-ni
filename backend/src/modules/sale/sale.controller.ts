// File: backend/src/modules/sale/sale.controller.ts
import path from 'path';
import { Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { generateSaleTicket } from '../../documents/sale-ticket.generator';
import { generateSalePDF } from '../../documents/sale-pdf.generator';
import { PaymentMethod } from '../../models/sale.model';
import {
    CreateQuoteInput,
    CreateSaleInput,
    SaleExportQuery,
    SaleHistoryQuery,
    SalesRangeQuery,
    TopProductsQuery,
} from './sale.schema';
import { SaleService } from './sale.service';

const CSV_HEADER = 'Fecha,Comprobante,Cliente,Documento,Metodo,Total,Estado';

const csvCell = (value: unknown) => `"${String(value ?? '-').replace(/"/g, '""')}"`;

export class SaleController {
    constructor(private readonly saleService: SaleService) {}

    create = catchAsync(async (req: Request, res: Response) => {
        const sale = await this.saleService.createSale(req.body as CreateSaleInput, String(req.user!._id));
        ApiResponse.success(res, 201, 'Venta procesada con éxito', sale);
    });

    createQuote = catchAsync(async (req: Request, res: Response) => {
        const quote = await this.saleService.createQuote(req.body as CreateQuoteInput, String(req.user!._id));
        ApiResponse.success(res, 201, 'Proforma guardada con éxito', quote);
    });

    getAll = catchAsync(async (req: Request, res: Response) => {
        const query = req.query as unknown as SaleHistoryQuery;
        const { sales, total, totalAmount } = await this.saleService.getHistory(query);
        ApiResponse.success(res, 200, 'Ventas obtenidas', sales, {
            total,
            page: query.page,
            pages: Math.ceil(total / query.limit),
            limit: query.limit,
            totalAmount,
        });
    });

    getQuotes = catchAsync(async (_req: Request, res: Response) => {
        ApiResponse.success(res, 200, 'Proformas obtenidas', await this.saleService.getQuotes());
    });

    getById = catchAsync(async (req: Request, res: Response) => {
        ApiResponse.success(res, 200, 'Venta obtenida', await this.saleService.getById(req.params.id));
    });

    convert = catchAsync(async (req: Request, res: Response) => {
        const sale = await this.saleService.convertQuote(
            req.params.id,
            String(req.user!._id),
            req.body.paymentMethod as PaymentMethod | undefined
        );
        ApiResponse.success(res, 200, 'Proforma convertida en venta con éxito', sale);
    });

    refund = catchAsync(async (req: Request, res: Response) => {
        const sale = await this.saleService.refundSale(req.params.id, req.body.reason || 'Anulación de venta');
        ApiResponse.success(res, 200, 'Venta anulada y stock restablecido', sale);
    });

    exportCsv = catchAsync(async (req: Request, res: Response) => {
        const sales = await this.saleService.getForExport(req.query as unknown as SaleExportQuery);
        const rows = sales.map((sale) => [
            sale.createdAt.toISOString().split('T')[0],
            sale.receiptNumber,
            sale.customerSnapshot?.nombre || 'Cliente Varios',
            sale.customerSnapshot?.numeroDocumento,
            sale.paymentMethod,
            sale.totalPrice,
            sale.status,
        ].map(csvCell).join(','));

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=reporte-ventas.csv');
        res.status(200).send([CSV_HEADER, ...rows].join('\n') + '\n');
    });

    ticket = catchAsync(async (req: Request, res: Response) => {
        const sale = await this.saleService.getById(req.params.id);
        const pdf = await generateSaleTicket(sale);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename=ticket-${sale.receiptNumber || 'quote'}.pdf`);
        res.send(pdf);
    });

    pdf = catchAsync(async (req: Request, res: Response) => {
        const sale = await this.saleService.getById(req.params.id);
        const doc = new PDFDocument({ size: 'A4', margin: 40 });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${sale.receiptType}-${sale._id}.pdf"`);
        doc.pipe(res);

        generateSalePDF(doc, sale, path.join(process.cwd(), 'public', 'logobw.jpg'));
        doc.end();
    });

    periodReport = catchAsync(async (req: Request, res: Response) => {
        ApiResponse.success(res, 200, 'Reporte de ventas obtenido', await this.saleService.getPeriodReport(req.query as unknown as SalesRangeQuery));
    });

    summary = catchAsync(async (req: Request, res: Response) => {
        ApiResponse.success(res, 200, 'Resumen de ventas obtenido', await this.saleService.getSummary(req.query as unknown as SalesRangeQuery));
    });

    topProducts = catchAsync(async (req: Request, res: Response) => {
        ApiResponse.success(res, 200, 'Productos más vendidos obtenidos', await this.saleService.getTopProducts(req.query as unknown as TopProductsQuery));
    });

    vendorReport = catchAsync(async (req: Request, res: Response) => {
        ApiResponse.success(res, 200, 'Reporte por vendedor obtenido', await this.saleService.getVendorReport(req.query as unknown as SalesRangeQuery));
    });
}
