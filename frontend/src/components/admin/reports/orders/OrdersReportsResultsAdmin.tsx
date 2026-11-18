
import RechardOrdersSales from "./OrdersReportChart";
import DonutChartsOrders from "./DonutChartsOrders";
import PaymentMethodsChart from "./PaymentMethodsChart";
import SalesByRegionChart from "./SalesByRegionChart";
import KpiCardsOrders from "./KpiCardsOrders";

import { getOrdersOverTime, getReportOrdersByCity, getReportOrdersByStatus, getSummaryOrders } from "@/features/order/services/orders";


type OrdersReportsResultsAdminProps = {
    startDate?: string;
    endDate?: string;
};

export default async function OrdersReportsResultsAdmin({
    startDate,
    endDate,
}: OrdersReportsResultsAdminProps) {


    const dataSummary = await getSummaryOrders({
        fechaInicio: startDate,
        fechaFin: endDate,
    });

    const dataRechardsOrders = await getOrdersOverTime({
        fechaInicio: startDate,
        fechaFin: endDate,
    });

    const dataStatusOrders = await getReportOrdersByStatus({
        fechaInicio: startDate,
        fechaFin: endDate,
    });

    // orders by city

    const dataCityOrders = await getReportOrdersByCity({
        fechaInicio: startDate,
        fechaFin: endDate,
    });

    console.log("dataCityOrders", dataCityOrders);


    return (
        <div className="space-y-2">
            {/* Header */}
            <header className="flex justify-between items-center">
                <div>
                    <h3 className="mb-1 text-sm font-semibold text-text-secondary">
                        Desde: {startDate ?? new Date().toLocaleDateString()} | Hasta:{" "}
                        {endDate ?? new Date().toLocaleDateString()}
                    </h3>
                </div>
            </header>

            {/* KPI CARDS */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {dataSummary && (
                    <KpiCardsOrders
                        kpis={dataSummary}
                    />
                )}
            </div>

            <div className="">
                <RechardOrdersSales
                    data={dataRechardsOrders}
                />
            </div>

            {/* GRID 3 CHARTS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Pie chart */}

                <div>
                    <DonutChartsOrders 
                        data={dataStatusOrders}
                    />
                </div>

                {/* Bar chart métodos de pago */}
                <div className="">
                    <PaymentMethodsChart />
                </div>

                {/* Bar chart regiones */}
                <div className="">
                    <SalesByRegionChart data={dataCityOrders} />
                </div>
            </div>
        </div>
    );
}
