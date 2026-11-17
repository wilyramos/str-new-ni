// File: backend/src/modules/reports/report.service.ts
import { IReportRepository } from './repositories/report.repository.interface';
import { ReportPeriod } from './report.schema';

export class ReportService {
    constructor(private readonly reportRepository: IReportRepository) { }

    /** Métricas del dashboard: ventas del periodo e inventario actual. */
    async getDashboardStats(period: ReportPeriod) {
        const [sales, inventory] = await Promise.all([
            this.reportRepository.getSalesStats(this.getStartDate(period)),
            this.reportRepository.getInventoryStats(),
        ]);

        return { ...sales, ...inventory };
    }

    /** Inicio del periodo: hoy a las 00:00, hace 7 días o hace un mes. */
    private getStartDate(period: ReportPeriod): Date {
        const date = new Date();
        date.setHours(0, 0, 0, 0);

        if (period === 'week') date.setDate(date.getDate() - 7);
        else if (period === 'month') date.setMonth(date.getMonth() - 1);

        return date;
    }
}
