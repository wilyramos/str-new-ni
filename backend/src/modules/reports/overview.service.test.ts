// File: backend/src/modules/reports/overview.service.test.ts
import { describe, expect, it } from 'vitest';
import { OverviewService, percentChange, periodRange } from './overview.service';
import { ChannelSummary, DateRange, IOverviewRepository } from './repositories/overview.repository.interface';

class FakeOverviewRepository implements IOverviewRepository {
    constructor(private readonly ranges: { current: DateRange }) { }
    private isCurrent = (r: DateRange) => r.from.getTime() === this.ranges.current.from.getTime();

    async getOnlineSummary(r: DateRange): Promise<ChannelSummary> {
        return this.isCurrent(r) ? { revenue: 300, count: 3 } : { revenue: 100, count: 1 };
    }
    async getPosSummary(r: DateRange): Promise<ChannelSummary> {
        return this.isCurrent(r) ? { revenue: 100, count: 1 } : { revenue: 100, count: 1 };
    }
    async getDailySeries() { return []; }
    async countNewCustomers(r: DateRange) { return this.isCurrent(r) ? 4 : 0; }
    async getPendingCounts() { return { toFulfill: 2, outOfStock: 0, awaitingPayment: 1, pendingClaims: 1 }; }
    async getStockAlerts() { return { lowCount: 1, outCount: 0, items: [] }; }
    async getRecentOrders() { return []; }
    async getTopProducts() { return []; }
}

describe('periodRange', () => {
    it('usa días completos en hora de Perú e incluye hoy', () => {
        // 2026-11-28 03:00 UTC = 2026-11-27 22:00 en Lima
        const { current, previous } = periodRange(7, new Date('2026-11-28T03:00:00Z'));
        expect(current.to.toISOString()).toBe('2026-11-28T05:00:00.000Z'); // 28/11 00:00 Lima
        expect(current.from.toISOString()).toBe('2026-11-21T05:00:00.000Z');
        expect(previous.to).toEqual(current.from);
        expect(previous.from.toISOString()).toBe('2026-11-14T05:00:00.000Z');
    });
});

describe('percentChange', () => {
    it('calcula la variación y devuelve null sin base', () => {
        expect(percentChange(150, 100)).toBe(50);
        expect(percentChange(0, 0)).toBe(0);
        expect(percentChange(10, 0)).toBeNull();
    });
});

describe('OverviewService.getOverview', () => {
    it('suma online + POS y compara con el periodo anterior', async () => {
        const now = () => new Date('2026-11-28T15:00:00Z');
        const repo = new FakeOverviewRepository(periodRange(30, now()));
        const result = await new OverviewService(repo, now).getOverview(30);

        expect(result.kpis.revenue).toEqual({ value: 400, change: 100 });
        expect(result.kpis.orders).toEqual({ value: 4, change: 100 });
        expect(result.kpis.avgTicket.value).toBe(100);
        expect(result.kpis.newCustomers).toEqual({ value: 4, change: null });
        expect(result.pending.toFulfill).toBe(2);
        expect(result.stock.threshold).toBe(5);
    });
});
