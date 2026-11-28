import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import OrdersFiltersReport from "@/components/admin/reports/orders/OrdersFiltersReport";

export default function OrdersReportLayout({ children }: { children: React.ReactNode }) {
    return (
        <AdminPageWrapper
            title="Reporte de órdenes"
            breadcrumbItems={[{ label: "Reportes", href: "/admin/reports" }]}
            breadcrumbCurrent="Órdenes"
            showBackButton={false}
        >
            <OrdersFiltersReport />
            {children}
        </AdminPageWrapper>
    );
}
