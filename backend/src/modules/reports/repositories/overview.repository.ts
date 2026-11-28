// File: backend/src/modules/reports/repositories/overview.repository.ts
import Order, { OrderStatus, PaymentStatus } from '../../../models/order.model';
import Product from '../../../models/product.model';
import User from '../../../models/user.model';
import Claim from '../../../models/claim.model';
import { Sale, SaleStatus } from '../../../models/sale.model';
import {
    ChannelSummary,
    DailyPoint,
    DateRange,
    IOverviewRepository,
    PendingCounts,
    RecentOrder,
    StockAlerts,
    TopProduct,
} from './overview.repository.interface';

const TIMEZONE = 'America/Lima';

/** Una orden online cuenta como venta si el pago está aprobado o ya pasó a un estado pagado. */
const PAID_ORDER_MATCH = {
    $or: [
        { 'payment.status': PaymentStatus.APPROVED },
        { status: { $in: [OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.PAID_BUT_OUT_OF_STOCK] } },
    ],
    'payment.status': { $ne: PaymentStatus.REFUNDED },
    status: { $ne: OrderStatus.CANCELED },
};

const COMPLETED_SALE_STATUSES = [SaleStatus.COMPLETED, SaleStatus.PARTIALLY_REFUNDED];

const inRange = (range: DateRange) => ({ createdAt: { $gte: range.from, $lt: range.to } });

/** Stock efectivo: suma de variantes si las tiene, si no el stock del producto. */
const EFFECTIVE_STOCK = {
    $cond: [
        { $gt: [{ $size: { $ifNull: ['$variants', []] } }, 0] },
        { $sum: '$variants.stock' },
        { $ifNull: ['$stock', 0] },
    ],
};

export class OverviewRepository implements IOverviewRepository {
    async getOnlineSummary(range: DateRange): Promise<ChannelSummary> {
        const [r] = await Order.aggregate([
            { $match: { ...inRange(range), ...PAID_ORDER_MATCH } },
            { $group: { _id: null, revenue: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
        ]);
        return { revenue: r?.revenue ?? 0, count: r?.count ?? 0 };
    }

    async getPosSummary(range: DateRange): Promise<ChannelSummary> {
        const [r] = await Sale.aggregate([
            { $match: { ...inRange(range), status: { $in: COMPLETED_SALE_STATUSES } } },
            { $group: { _id: null, revenue: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
        ]);
        return { revenue: r?.revenue ?? 0, count: r?.count ?? 0 };
    }

    async getDailySeries(range: DateRange): Promise<DailyPoint[]> {
        const byDay = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TIMEZONE } };
        const [online, pos] = await Promise.all([
            Order.aggregate<{ _id: string; total: number }>([
                { $match: { ...inRange(range), ...PAID_ORDER_MATCH } },
                { $group: { _id: byDay, total: { $sum: '$totalPrice' } } },
            ]),
            Sale.aggregate<{ _id: string; total: number }>([
                { $match: { ...inRange(range), status: { $in: COMPLETED_SALE_STATUSES } } },
                { $group: { _id: byDay, total: { $sum: '$totalPrice' } } },
            ]),
        ]);

        const onlineMap = new Map(online.map((d) => [d._id, d.total]));
        const posMap = new Map(pos.map((d) => [d._id, d.total]));

        // Un punto por día del rango, aunque no haya ventas.
        const points: DailyPoint[] = [];
        for (let t = range.from.getTime(); t < range.to.getTime(); t += 86_400_000) {
            const date = new Date(t).toLocaleDateString('en-CA', { timeZone: TIMEZONE });
            if (points.at(-1)?.date === date) continue;
            points.push({ date, online: onlineMap.get(date) ?? 0, pos: posMap.get(date) ?? 0 });
        }
        return points;
    }

    async countNewCustomers(range: DateRange): Promise<number> {
        return await User.countDocuments({ ...inRange(range), rol: 'cliente' });
    }

    async getPendingCounts(): Promise<PendingCounts> {
        const [statusCounts, pendingClaims] = await Promise.all([
            Order.aggregate<{ _id: string; count: number }>([
                { $match: { status: { $in: [OrderStatus.PROCESSING, OrderStatus.PAID_BUT_OUT_OF_STOCK, OrderStatus.AWAITING_PAYMENT] } } },
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            Claim.countDocuments({ 'resolution.estado': { $in: ['Pendiente', 'En Proceso'] } }),
        ]);
        const count = (status: OrderStatus) => statusCounts.find((s) => s._id === status)?.count ?? 0;
        return {
            toFulfill: count(OrderStatus.PROCESSING),
            outOfStock: count(OrderStatus.PAID_BUT_OUT_OF_STOCK),
            awaitingPayment: count(OrderStatus.AWAITING_PAYMENT),
            pendingClaims,
        };
    }

    async getStockAlerts(threshold: number, limit: number): Promise<StockAlerts> {
        const [r] = await Product.aggregate([
            { $match: { isActive: true, deletedAt: null } },
            { $project: { nombre: 1, imagen: { $arrayElemAt: ['$imagenes', 0] }, stock: EFFECTIVE_STOCK } },
            { $match: { stock: { $lte: threshold } } },
            {
                $facet: {
                    counts: [
                        {
                            $group: {
                                _id: null,
                                out: { $sum: { $cond: [{ $lte: ['$stock', 0] }, 1, 0] } },
                                low: { $sum: { $cond: [{ $gt: ['$stock', 0] }, 1, 0] } },
                            },
                        },
                    ],
                    items: [{ $sort: { stock: 1, nombre: 1 } }, { $limit: limit }],
                },
            },
        ]);

        return {
            lowCount: r?.counts?.[0]?.low ?? 0,
            outCount: r?.counts?.[0]?.out ?? 0,
            items: (r?.items ?? []).map((p: { _id: unknown; nombre: string; imagen?: string; stock: number }) => ({
                productId: String(p._id),
                nombre: p.nombre,
                imagen: p.imagen ?? null,
                stock: p.stock,
            })),
        };
    }

    async getRecentOrders(limit: number): Promise<RecentOrder[]> {
        const orders = await Order.find({}, { orderNumber: 1, customerProfile: 1, totalPrice: 1, status: 1, createdAt: 1 })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();
        return orders.map((o) => ({
            id: String(o._id),
            orderNumber: o.orderNumber,
            customer: [o.customerProfile?.nombre, o.customerProfile?.apellidos].filter(Boolean).join(' ') || o.customerProfile?.email || '—',
            total: o.totalPrice,
            status: o.status,
            createdAt: o.createdAt,
        }));
    }

    async getTopProducts(range: DateRange, limit: number): Promise<TopProduct[]> {
        const rows = await Order.aggregate([
            { $match: { ...inRange(range), ...PAID_ORDER_MATCH } },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.productId',
                    nombre: { $first: '$items.nombre' },
                    imagen: { $first: '$items.imagen' },
                    quantity: { $sum: '$items.quantity' },
                    revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
                },
            },
            { $sort: { quantity: -1, revenue: -1 } },
            { $limit: limit },
        ]);
        return rows.map((r) => ({
            productId: String(r._id),
            nombre: r.nombre,
            imagen: r.imagen ?? null,
            quantity: r.quantity,
            revenue: r.revenue,
        }));
    }
}
