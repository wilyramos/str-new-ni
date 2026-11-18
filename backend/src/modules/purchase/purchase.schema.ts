// File: backend/src/modules/purchase/purchase.schema.ts
import { z } from 'zod';
import { idParam, objectId } from '../../utils/zod-helpers';

const PurchaseItemSchema = z.object({
    productId: objectId('ID de producto inválido'),
    quantity: z
        .number({ error: 'La cantidad debe ser un número' })
        .int('La cantidad debe ser un número entero')
        .min(1, 'La cantidad debe ser al menos 1'),
    priceUnit: z
        .number({ error: 'El precio unitario debe ser un número' })
        .min(0, 'El precio unitario no puede ser negativo'),
});

// Los totales no se aceptan del cliente: los calcula el servicio.
export const CreatePurchaseSchema = z.object({
    body: z.object({
        proveedor: z.string({ error: 'Proveedor es requerido' }).trim().min(1, 'Proveedor es requerido').max(150),
        items: z.array(PurchaseItemSchema).min(1, 'Debe haber al menos un item en la compra'),
    }),
});

export const GetPurchasesSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),
        numeroCompra: z.coerce
            .number({ error: 'El número de compra debe ser un número válido' })
            .int('El número de compra debe ser un número válido')
            .optional(),
        proveedor: z.string().trim().max(150).optional(),
        fecha: z
            .string()
            .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener el formato AAAA-MM-DD')
            .optional(),
    }),
});

export const PurchaseIdParamSchema = idParam('id', 'ID de compra inválido');

export type CreatePurchaseDto = z.infer<typeof CreatePurchaseSchema>['body'];
export type GetPurchasesQuery = z.infer<typeof GetPurchasesSchema>['query'];
