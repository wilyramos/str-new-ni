// File: frontend/src/features/dashboard/schemas/dashboard.schema.ts
// Contrato de GET /reports/v3/overview (backend/src/modules/reports/overview.service.ts).

import { z } from "zod";

export const OVERVIEW_DAYS = [7, 30, 90] as const;
export type OverviewDays = (typeof OVERVIEW_DAYS)[number];

const Kpi = z.object({ value: z.number(), change: z.number().nullable() });
const Channel = z.object({ revenue: z.number(), count: z.number() });

export const OverviewSchema = z.object({
    period: z.object({ days: z.number(), from: z.string(), to: z.string() }),
    kpis: z.object({ revenue: Kpi, orders: Kpi, avgTicket: Kpi, newCustomers: Kpi }),
    channels: z.object({ online: Channel, pos: Channel }),
    series: z.array(z.object({ date: z.string(), online: z.number(), pos: z.number() })),
    pending: z.object({
        toFulfill: z.number(),
        outOfStock: z.number(),
        awaitingPayment: z.number(),
        pendingClaims: z.number(),
    }),
    stock: z.object({
        threshold: z.number(),
        lowCount: z.number(),
        outCount: z.number(),
        items: z.array(z.object({ productId: z.string(), nombre: z.string(), imagen: z.string().nullable(), stock: z.number() })),
    }),
    recentOrders: z.array(
        z.object({
            id: z.string(),
            orderNumber: z.string(),
            customer: z.string(),
            total: z.number(),
            status: z.string(),
            createdAt: z.string(),
        })
    ),
    topProducts: z.array(
        z.object({ productId: z.string(), nombre: z.string(), imagen: z.string().nullable(), quantity: z.number(), revenue: z.number() })
    ),
});

export type Overview = z.infer<typeof OverviewSchema>;

export const OverviewApiResponseSchema = z.object({ success: z.boolean(), data: OverviewSchema });
