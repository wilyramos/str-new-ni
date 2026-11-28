// File: backend/src/modules/reports/repositories/report.repository.ts
import Product from '../../../models/product.model';
import { Sale, SaleStatus } from '../../../models/sale.model';
import { LOW_STOCK_THRESHOLD } from '../../inventory/inventory.service';
import { InventoryStats, IReportRepository, SalesStats } from './report.repository.interface';

export class ReportRepository implements IReportRepository {
    async getSalesStats(since: Date): Promise<SalesStats> {
        const [result] = await Sale.aggregate([
            { $match: { createdAt: { $gte: since }, status: SaleStatus.COMPLETED } },
            {
                $facet: {
                    totals: [
                        {
                            $group: {
                                _id: null,
                                totalSales: { $sum: '$totalPrice' },
                                totalOrders: { $sum: 1 },
                                // Utilidad = (precio - costo unitario) × cantidad, por cada ítem
                                netProfit: {
                                    $sum: {
                                        $reduce: {
                                            input: '$items',
                                            initialValue: 0,
                                            in: {
                                                $add: [
                                                    '$$value',
                                                    {
                                                        $multiply: [
                                                            { $subtract: ['$$this.price', { $ifNull: ['$$this.cost', 0] }] },
                                                            { $ifNull: ['$$this.quantity', 1] },
                                                        ],
                                                    },
                                                ],
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    ],
                    byMethod: [
                        { $group: { _id: '$paymentMethod', amount: { $sum: '$totalPrice' } } },
                        { $project: { _id: 0, method: '$_id', amount: 1 } },
                        { $sort: { method: 1 } },
                    ],
                },
            },
        ]);

        const totals = result?.totals?.[0];

        return {
            totalSales: totals?.totalSales ?? 0,
            totalOrders: totals?.totalOrders ?? 0,
            netProfit: totals?.netProfit ?? 0,
            salesByMethod: result?.byMethod ?? [],
        };
    }

    async getInventoryStats(): Promise<InventoryStats> {
        const [result] = await Product.aggregate([
            { $match: { isActive: true, deletedAt: null } },
            {
                $group: {
                    _id: null,
                    inventoryValue: {
                        $sum: { $multiply: [{ $ifNull: ['$costo', 0] }, { $ifNull: ['$stock', 0] }] },
                    },
                    // Mismo umbral que el módulo de inventario.
                    lowStockCount: { $sum: { $cond: [{ $lte: [{ $ifNull: ['$stock', 0] }, LOW_STOCK_THRESHOLD] }, 1, 0] } },
                },
            },
        ]);

        return {
            inventoryValue: result?.inventoryValue ?? 0,
            lowStockCount: result?.lowStockCount ?? 0,
        };
    }
}
