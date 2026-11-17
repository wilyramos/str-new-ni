// File: backend/src/modules/reports/report.service.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReportService } from './report.service';
import { InventoryStats, IReportRepository, SalesStats } from './repositories/report.repository.interface';

const salesStats: SalesStats = {
    totalSales: 140,
    totalOrders: 2,
    netProfit: 80,
    salesByMethod: [{ method: 'CASH', amount: 140 }],
};
const inventoryStats: InventoryStats = { inventoryValue: 90, lowStockCount: 1 };

/** Repositorio falso que registra desde qué fecha se pidieron las ventas. */
class FakeReportRepository implements IReportRepository {
    requestedSince: Date | null = null;

    async getSalesStats(since: Date) {
        this.requestedSince = since;
        return salesStats;
    }

    async getInventoryStats() {
        return inventoryStats;
    }
}

describe('ReportService.getDashboardStats', () => {
    let repository: FakeReportRepository;
    let service: ReportService;

    beforeEach(() => {
        vi.useFakeTimers();
        // 15 de marzo de 2026, 14:30 hora local
        vi.setSystemTime(new Date(2026, 2, 15, 14, 30, 0));
        repository = new FakeReportRepository();
        service = new ReportService(repository);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('combina las métricas de ventas e inventario', async () => {
        expect(await service.getDashboardStats('today')).toEqual({ ...salesStats, ...inventoryStats });
    });

    it('today: desde las 00:00 de hoy', async () => {
        await service.getDashboardStats('today');
        expect(repository.requestedSince).toEqual(new Date(2026, 2, 15, 0, 0, 0, 0));
    });

    it('week: desde hace 7 días a las 00:00', async () => {
        await service.getDashboardStats('week');
        expect(repository.requestedSince).toEqual(new Date(2026, 2, 8, 0, 0, 0, 0));
    });

    it('month: desde el mismo día del mes anterior a las 00:00', async () => {
        await service.getDashboardStats('month');
        expect(repository.requestedSince).toEqual(new Date(2026, 1, 15, 0, 0, 0, 0));
    });
});
