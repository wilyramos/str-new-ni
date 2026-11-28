// File: frontend/app/admin/reports/page.tsx
// Índice de reportes: resumen real de ventas del último mes y acceso a cada reporte.

import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BarChart3, Package, Receipt, Users } from "lucide-react";
import SalesReportsCards from "@/components/admin/reports/SalesReportsCards";
import SpinnerLoading from "@/components/ui/spinner-loading";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";

const REPORTS = [
    { href: "/admin/reports/sales", icon: BarChart3, title: "Ventas", description: "Ingresos, número de ventas y evolución por fechas." },
    { href: "/admin/reports/sales/products", icon: Package, title: "Ventas por producto", description: "Qué productos se venden más y cuánto generan." },
    { href: "/admin/reports/sales/vendors", icon: Users, title: "Ventas por vendedor", description: "Rendimiento de cada vendedor en el punto de venta." },
    { href: "/admin/reports/orders", icon: Receipt, title: "Órdenes online", description: "Estados, métodos de pago y ciudades de los pedidos web." },
];

export default function ReportsAdminPage() {
    return (
        <AdminPageWrapper
            title="Reportes"
            description="Analiza las ventas de la tienda online y del punto de venta."
            breadcrumbItems={[{ label: "Panel", href: "/admin" }]}
            breadcrumbCurrent="Reportes"
            showBackButton={false}
        >
            <div className="space-y-8">
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {REPORTS.map(({ href, icon: Icon, title, description }) => (
                        <Link
                            key={href}
                            href={href}
                            className="group flex flex-col gap-3 rounded-xl border border-border-primary bg-surface-primary p-4 transition-colors hover:border-border-strong"
                        >
                            <span className="flex size-9 items-center justify-center rounded-lg bg-surface-secondary text-text-secondary">
                                <Icon className="size-4" />
                            </span>
                            <div className="flex-1">
                                <p className="text-sm font-semibold text-text-primary">{title}</p>
                                <p className="mt-0.5 text-xs text-text-tertiary">{description}</p>
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-accent">
                                Abrir reporte <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                            </span>
                        </Link>
                    ))}
                </div>

                <Suspense fallback={<SpinnerLoading />}>
                    <SalesReportsCards />
                </Suspense>
            </div>
        </AdminPageWrapper>
    );
}
