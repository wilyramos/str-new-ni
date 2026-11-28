// File: backend/src/modules/reports/report.schema.ts
import { z } from 'zod';

export const REPORT_PERIODS = ['today', 'week', 'month'] as const;
export type ReportPeriod = (typeof REPORT_PERIODS)[number];

export const DashboardStatsSchema = z.object({
    query: z.object({
        period: z
            .enum(REPORT_PERIODS, { error: 'El periodo debe ser today, week o month' })
            .default('today'),
    }),
});

export const OVERVIEW_DAYS = [7, 30, 90] as const;
export type OverviewDays = (typeof OVERVIEW_DAYS)[number];

export const OverviewSchema = z.object({
    query: z.object({
        days: z.coerce
            .number()
            .refine((d): d is OverviewDays => (OVERVIEW_DAYS as readonly number[]).includes(d), 'El periodo debe ser 7, 30 o 90 días')
            .default(30),
    }),
});
