// File: backend/src/modules/sale/sale.schema.ts
import { z } from 'zod';
import { objectId, idParam } from '../../utils/zod-helpers';
import { PaymentMethod, SaleStatus } from '../../models/sale.model';

const saleItemSchema = z.object({
    product: objectId('ID de producto inválido'),
    variantId: objectId('ID de variante inválido').optional(),
    quantity: z.coerce.number().int('La cantidad debe ser un entero').min(1, 'La cantidad debe ser mayor a 0'),
});

const customerSnapshotSchema = z.object({
    nombre: z.string().trim().max(120).optional(),
    tipoDocumento: z.enum(['DNI', 'RUC', 'CE']).optional(),
    numeroDocumento: z.string().trim().max(20).optional(),
    telefono: z.string().trim().max(20).optional(),
    email: z.string().trim().toLowerCase().max(120).optional(),
    direccion: z.string().trim().max(200).optional(),
});

const saleDraftBody = {
    items: z.array(saleItemSchema).min(1, 'Debe enviar al menos un producto'),
    customer: objectId('ID de cliente inválido').optional(),
    customerSnapshot: customerSnapshotSchema.optional(),
    totalDiscountAmount: z.coerce.number().min(0, 'El descuento no puede ser negativo').default(0),
};

export const CreateSaleSchema = z.object({
    body: z.object({
        ...saleDraftBody,
        paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.CASH),
        deliveryMethod: z.enum(['PICKUP', 'DELIVERY']).default('PICKUP'),
        receiptType: z.enum(['TICKET', 'BOLETA', 'FACTURA']).default('TICKET'),
        storeLocation: z.string().trim().max(120).optional(),
    }),
});

export const CreateQuoteSchema = z.object({
    body: z.object(saleDraftBody),
});

export const ConvertQuoteSchema = z.object({
    params: z.object({ id: objectId('ID de proforma inválido') }),
    body: z.object({
        paymentMethod: z.nativeEnum(PaymentMethod).optional(),
    }),
});

export const RefundSaleSchema = z.object({
    params: z.object({ id: objectId('ID de venta inválido') }),
    body: z.object({
        reason: z.string().trim().max(300).optional(),
    }),
});

export const SaleIdParamSchema = idParam('id', 'ID de venta inválido');

const dateString = z.string().trim().min(1).optional();

const statusFilter = z.enum([
    SaleStatus.PENDING,
    SaleStatus.COMPLETED,
    SaleStatus.PARTIALLY_REFUNDED,
    SaleStatus.REFUNDED,
    SaleStatus.CANCELED,
]);

export const SaleHistoryQuerySchema = z.object({
    query: z.object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),
        search: z.string().trim().max(100).optional(),
        startDate: dateString,
        endDate: dateString,
        status: statusFilter.optional(),
        cashShiftId: objectId('ID de turno inválido').optional(),
    }),
});

export const SaleExportQuerySchema = z.object({
    query: z.object({
        search: z.string().trim().max(100).optional(),
        startDate: dateString,
        endDate: dateString,
        status: statusFilter.optional(),
        cashShiftId: objectId('ID de turno inválido').optional(),
    }),
});

const rangeQuery = {
    fechaInicio: z.string().trim().min(1, 'Debe proporcionar fechaInicio'),
    fechaFin: z.string().trim().min(1, 'Debe proporcionar fechaFin'),
};

export const SalesRangeQuerySchema = z.object({
    query: z.object(rangeQuery),
});

export const TopProductsQuerySchema = z.object({
    query: z.object({
        ...rangeQuery,
        limit: z.coerce.number().int().min(1).max(50).default(10),
    }),
});

export type CreateSaleInput = z.infer<typeof CreateSaleSchema>['body'];
export type CreateQuoteInput = z.infer<typeof CreateQuoteSchema>['body'];
export type SaleHistoryQuery = z.infer<typeof SaleHistoryQuerySchema>['query'];
export type SaleExportQuery = z.infer<typeof SaleExportQuerySchema>['query'];
export type SalesRangeQuery = z.infer<typeof SalesRangeQuerySchema>['query'];
export type TopProductsQuery = z.infer<typeof TopProductsQuerySchema>['query'];
