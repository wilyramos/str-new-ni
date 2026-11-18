// File: backend/src/modules/inventory/inventory.schema.ts
import { z } from 'zod';
import { objectId } from '../../utils/zod-helpers';

export const INVENTORY_FILTERS = ['all', 'low', 'out'] as const;
export type InventoryFilter = (typeof INVENTORY_FILTERS)[number];

export const GetInventorySchema = z.object({
    query: z.object({
        search: z.string().trim().max(100).optional(),
        filter: z.enum(INVENTORY_FILTERS, { error: 'El filtro debe ser all, low u out' }).default('all'),
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),
    }),
});

export const AdjustStockSchema = z.object({
    body: z.object({
        productId: objectId('ID de producto inválido'),
        variantId: objectId('ID de variante inválido').nullish(),
        newStock: z.coerce
            .number({ error: 'El stock debe ser un número' })
            .int('El stock debe ser un número entero')
            .min(0, 'El valor de stock debe ser mayor o igual a 0.'),
        reason: z.string().trim().max(300).optional(),
    }),
});

export const GetInventoryLogsSchema = z.object({
    query: z.object({
        productId: objectId('ID de producto inválido').optional(),
        limit: z.coerce.number().int().min(1).max(200).default(50),
    }),
});

export type GetInventoryQuery = z.infer<typeof GetInventorySchema>['query'];
export type AdjustStockDto = z.infer<typeof AdjustStockSchema>['body'];
export type GetInventoryLogsQuery = z.infer<typeof GetInventoryLogsSchema>['query'];
