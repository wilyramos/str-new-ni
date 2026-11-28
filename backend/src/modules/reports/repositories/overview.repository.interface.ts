// File: backend/src/modules/reports/repositories/overview.repository.interface.ts
// Datos del resumen del panel (/admin). Todos los métodos devuelven objetos planos.

export interface DateRange {
    from: Date; // inclusivo
    to: Date;   // exclusivo
}

export interface ChannelSummary {
    revenue: number;
    count: number;
}

export interface DailyPoint {
    date: string; // YYYY-MM-DD en hora de Perú
    online: number;
    pos: number;
}

export interface PendingCounts {
    toFulfill: number;        // pagadas pendientes de despacho (processing)
    outOfStock: number;       // pagadas sin stock (paid_but_out_of_stock)
    awaitingPayment: number;  // creadas sin pago confirmado
    pendingClaims: number;    // reclamos "Pendiente" o "En Proceso"
}

export interface StockAlertItem {
    productId: string;
    nombre: string;
    imagen: string | null;
    stock: number;
}

export interface StockAlerts {
    lowCount: number; // 0 < stock <= umbral
    outCount: number; // stock <= 0
    items: StockAlertItem[];
}

export interface RecentOrder {
    id: string;
    orderNumber: string;
    customer: string;
    total: number;
    status: string;
    createdAt: Date;
}

export interface TopProduct {
    productId: string;
    nombre: string;
    imagen: string | null;
    quantity: number;
    revenue: number;
}

export interface IOverviewRepository {
    getOnlineSummary(range: DateRange): Promise<ChannelSummary>;
    getPosSummary(range: DateRange): Promise<ChannelSummary>;
    getDailySeries(range: DateRange): Promise<DailyPoint[]>;
    countNewCustomers(range: DateRange): Promise<number>;
    getPendingCounts(): Promise<PendingCounts>;
    getStockAlerts(threshold: number, limit: number): Promise<StockAlerts>;
    getRecentOrders(limit: number): Promise<RecentOrder[]>;
    getTopProducts(range: DateRange, limit: number): Promise<TopProduct[]>;
}
