import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import SalesButtonsFilter from "@/components/admin/reports/sales/SalesButtonsFilter";

export default function SalesReportLayout({ children }: { children: React.ReactNode }) {
    return (
        <AdminPageWrapper
            title="Reporte de ventas"
            breadcrumbItems={[{ label: "Reportes", href: "/admin/reports" }]}
            breadcrumbCurrent="Ventas"
            showBackButton={false}
        >
            <SalesButtonsFilter />
            {children}
        </AdminPageWrapper>
    );
}
