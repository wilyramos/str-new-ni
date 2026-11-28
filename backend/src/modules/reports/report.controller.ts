// File: backend/src/modules/reports/report.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { OverviewDays, ReportPeriod } from './report.schema';
import { OverviewService } from './overview.service';
import { ReportService } from './report.service';

export class ReportController {
    constructor(
        private readonly reportService: ReportService,
        private readonly overviewService: OverviewService
    ) { }

    getDashboardStats = catchAsync(async (req: Request, res: Response) => {
        const stats = await this.reportService.getDashboardStats(req.query.period as ReportPeriod);
        ApiResponse.success(res, 200, 'Métricas obtenidas', stats);
    });

    getOverview = catchAsync(async (req: Request, res: Response) => {
        const overview = await this.overviewService.getOverview(Number(req.query.days) as OverviewDays);
        ApiResponse.success(res, 200, 'Resumen del panel obtenido', overview);
    });
}
