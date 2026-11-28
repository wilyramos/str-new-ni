// File: backend/src/modules/reports/report.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { ReportController } from './report.controller';
import { ReportService } from './report.service';
import { ReportRepository } from './repositories/report.repository';
import { OverviewService } from './overview.service';
import { OverviewRepository } from './repositories/overview.repository';

const reportRepository = new ReportRepository();

export const reportService = new ReportService(reportRepository);
export const overviewService = new OverviewService(new OverviewRepository());
export const reportController = new ReportController(reportService, overviewService);
