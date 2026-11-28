// File: backend/src/modules/reports/overview.service.ts
// Resumen del panel de administración: ventas (online + POS) del periodo frente al anterior,
// tareas pendientes, alertas de stock, últimos pedidos y productos más vendidos.

import { LOW_STOCK_THRESHOLD } from '../inventory/inventory.service';
import { DateRange, IOverviewRepository } from './repositories/overview.repository.interface';
import { OverviewDays } from './report.schema';

const DAY_MS = 86_400_000;
const PERU_OFFSET_MS = -5 * 60 * 60 * 1000; // Perú no usa horario de verano

/** Variación porcentual; null si no hay base de comparación. */
export function percentChange(current: number, previous: number): number | null {
    if (previous === 0) return current === 0 ? 0 : null;
    return Math.round(((current - previous) / previous) * 1000) / 10;
}

/** Rango de los últimos `days` días incluyendo hoy, con días completos en hora de Perú. */
export function periodRange(days: number, now: Date): { current: DateRange; previous: DateRange } {
    const peruNow = new Date(now.getTime() + PERU_OFFSET_MS);
    const startOfTomorrowPeru = Date.UTC(peruNow.getUTCFullYear(), peruNow.getUTCMonth(), peruNow.getUTCDate() + 1) - PERU_OFFSET_MS;
    const to = new Date(startOfTomorrowPeru);
    const from = new Date(to.getTime() - days * DAY_MS);
    const previousFrom = new Date(from.getTime() - days * DAY_MS);
    return { current: { from, to }, previous: { from: previousFrom, to: from } };
}

export class OverviewService {
    constructor(
        private readonly repository: IOverviewRepository,
        private readonly now: () => Date = () => new Date()
    ) { }

    async getOverview(days: OverviewDays) {
        const { current, previous } = periodRange(days, this.now());

        const [online, onlinePrev, pos, posPrev, customers, customersPrev, series, pending, stock, recentOrders, topProducts] =
            await Promise.all([
                this.repository.getOnlineSummary(current),
                this.repository.getOnlineSummary(previous),
                this.repository.getPosSummary(current),
                this.repository.getPosSummary(previous),
                this.repository.countNewCustomers(current),
                this.repository.countNewCustomers(previous),
                this.repository.getDailySeries(current),
                this.repository.getPendingCounts(),
                this.repository.getStockAlerts(LOW_STOCK_THRESHOLD, 6),
                this.repository.getRecentOrders(6),
                this.repository.getTopProducts(current, 5),
            ]);

        const revenue = online.revenue + pos.revenue;
        const revenuePrev = onlinePrev.revenue + posPrev.revenue;
        const orders = online.count + pos.count;
        const ordersPrev = onlinePrev.count + posPrev.count;
        const avgTicket = orders ? revenue / orders : 0;
        const avgTicketPrev = ordersPrev ? revenuePrev / ordersPrev : 0;

        return {
            period: { days, from: current.from, to: current.to },
            kpis: {
                revenue: { value: revenue, change: percentChange(revenue, revenuePrev) },
                orders: { value: orders, change: percentChange(orders, ordersPrev) },
                avgTicket: { value: avgTicket, change: percentChange(avgTicket, avgTicketPrev) },
                newCustomers: { value: customers, change: percentChange(customers, customersPrev) },
            },
            channels: { online, pos },
            series,
            pending,
            stock: { threshold: LOW_STOCK_THRESHOLD, ...stock },
            recentOrders,
            topProducts,
        };
    }
}
