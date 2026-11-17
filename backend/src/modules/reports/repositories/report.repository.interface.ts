// File: backend/src/modules/reports/repositories/report.repository.interface.ts

export interface SalesStats {
    totalSales: number;
    totalOrders: number;
    netProfit: number;
    salesByMethod: { method: string; amount: number }[];
}

export interface InventoryStats {
    inventoryValue: number;
    lowStockCount: number;
}

export interface IReportRepository {
    /** Totales de ventas completadas desde la fecha indicada. */
    getSalesStats(since: Date): Promise<SalesStats>;
    /** Valor del inventario activo (costo × stock) y productos con stock bajo. */
    getInventoryStats(): Promise<InventoryStats>;
}
