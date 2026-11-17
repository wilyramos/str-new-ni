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
