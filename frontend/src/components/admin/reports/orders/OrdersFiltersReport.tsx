"use client";

import DateRangeDropdown from "@/components/admin/reports/FiltersReportsSales";

/** Barra de filtros del reporte de órdenes. El encabezado lo pone la página. */
export default function OrdersFiltersReport() {
    return (
        <div className="mb-6 flex justify-end border-b border-border-primary pb-4">
            <DateRangeDropdown />
        </div>
    );
}
