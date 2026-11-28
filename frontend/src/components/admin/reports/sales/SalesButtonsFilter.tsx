"use client"

import DateRangeDropdown from "@/components/admin/reports/FiltersReportsSales";
import { LayoutDashboard, Package, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
    { href: "/admin/reports/sales", label: "Vista general", icon: LayoutDashboard },
    { href: "/admin/reports/sales/products", label: "Productos", icon: Package },
    { href: "/admin/reports/sales/vendors", label: "Vendedores", icon: Users },
];

/** Pestañas del reporte de ventas y filtro de fechas. El encabezado lo pone la página. */
export default function SalesButtonsFilter() {
    const pathname = usePathname();

    return (
        <div className="mb-6 flex flex-col gap-4 border-b border-border-primary sm:flex-row sm:items-end sm:justify-between">
            <nav aria-label="Secciones del reporte de ventas" className="flex flex-wrap gap-1">
                {tabs.map(({ href, label, icon: Icon }) => {
                    const active = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                                active
                                    ? "border-brand-accent text-text-primary"
                                    : "border-transparent text-text-tertiary hover:text-text-primary"
                            }`}
                        >
                            <Icon size={16} />
                            {label}
                        </Link>
                    );
                })}
            </nav>
            <div className="pb-2">
                <DateRangeDropdown />
            </div>
        </div>
    );
}
