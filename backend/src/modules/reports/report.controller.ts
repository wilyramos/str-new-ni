// File: backend/src/modules/reports/report.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { ReportPeriod } from './report.schema';
import { ReportService } from './report.service';

export class ReportController {
    constructor(private readonly reportService: ReportService) { }

    getDashboardStats = catchAsync(async (req: Request, res: Response) => {
        const stats = await this.reportService.getDashboardStats(req.query.period as ReportPeriod);
        ApiResponse.success(res, 200, 'Métricas obtenidas', stats);
    });
}
