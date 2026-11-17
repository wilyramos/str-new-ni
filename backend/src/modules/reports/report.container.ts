// File: backend/src/modules/reports/report.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { ReportController } from './report.controller';
import { ReportService } from './report.service';
import { ReportRepository } from './repositories/report.repository';

const reportRepository = new ReportRepository();

export const reportService = new ReportService(reportRepository);
export const reportController = new ReportController(reportService);
