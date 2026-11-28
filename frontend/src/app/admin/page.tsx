// File: frontend/src/app/admin/page.tsx
// Resumen del panel: ventas, pendientes, stock, pedidos recientes y configuración de la tienda.

import Link from "next/link";
import { ExternalLink, MonitorSmartphone, Plus, RefreshCw } from "lucide-react";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import { Button } from "@/components/ui/button";
import { verifySession } from "@/auth/dal";
import { getOverview } from "@/features/dashboard/services/dashboard.service";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import { OVERVIEW_DAYS, type OverviewDays } from "@/features/dashboard/schemas/dashboard.schema";
import type { StoreSettings } from "@/features/store-settings/schemas/store-settings.schema";
import SalesChart from "@/features/dashboard/components/SalesChart";
import {
    KpiGrid,
    Panel,
    PendingTasks,
    PeriodSelector,
    RecentOrders,
    SetupChecklist,
    StockAlerts,
    TopProducts,
} from "@/features/dashboard/components/DashboardBlocks";

function setupSteps(s: StoreSettings) {
    const { identity, contact, social, seo } = s;
    return [
        { label: "Sube el logo de la tienda", done: !!identity.logoUrl, href: "/admin/settings?tab=identity" },
        { label: "Añade el número de WhatsApp", done: !!contact.whatsappNumber, href: "/admin/settings?tab=contact" },
        { label: "Añade un correo de contacto", done: !!(contact.email || contact.supportEmail), href: "/admin/settings?tab=contact" },
        { label: "Indica la dirección", done: !!contact.address.street, href: "/admin/settings?tab=contact" },
        { label: "Conecta tus redes sociales", done: Object.values(social).some(Boolean), href: "/admin/settings?tab=social" },
        { label: "Completa razón social y RUC", done: !!(identity.legalName && identity.taxId), href: "/admin/settings?tab=identity" },
        { label: "Define la URL pública del sitio", done: !!identity.siteUrl, href: "/admin/settings?tab=identity" },
        { label: "Sube la imagen para compartir", done: !!seo.ogImageUrl, href: "/admin/settings?tab=seo" },
    ];
}

function greeting() {
    const hour = Number(new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: "America/Lima" }));
    return hour < 12 ? "Buenos días" : hour < 19 ? "Buenas tardes" : "Buenas noches";
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
    const { days: daysParam } = await searchParams;
    const days = (OVERVIEW_DAYS as readonly number[]).includes(Number(daysParam)) ? (Number(daysParam) as OverviewDays) : 30;

    const session = await verifySession();
    const [overview, settings] = await Promise.all([getOverview(days, session.token), getStoreSettings()]);
    const firstName = session.user.nombre?.split(" ")[0];

    return (
        <AdminPageWrapper
            title={`${greeting()}${firstName ? `, ${firstName}` : ""}`}
            description={`Resumen de ${settings.identity.storeName} en los últimos ${days} días.`}
            showBackButton={false}
            actions={
                <>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/" target="_blank">
                            <ExternalLink /> Ver tienda
                        </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/pos">
                            <MonitorSmartphone /> POS
                        </Link>
                    </Button>
                    <Button asChild size="sm">
                        <Link href="/admin/products/new">
                            <Plus /> Nuevo producto
                        </Link>
                    </Button>
                </>
            }
        >
            <div className="space-y-4 p-1">
                <SetupChecklist steps={setupSteps(settings)} />

                {!overview ? (
                    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border-primary bg-surface-primary px-6 py-12 text-center">
                        <p className="text-sm font-medium">No se pudieron cargar las métricas.</p>
                        <p className="text-xs text-text-tertiary">Comprueba que la API esté disponible e inténtalo de nuevo.</p>
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/admin?days=${days}`}>
                                <RefreshCw /> Reintentar
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="flex justify-end">
                            <PeriodSelector days={days} />
                        </div>

                        <KpiGrid overview={overview} />

                        <div className="grid gap-4 xl:grid-cols-3">
                            <Panel
                                title="Ingresos por día"
                                description="Tienda online y punto de venta"
                                action={{ href: "/admin/reports/sales", label: "Reportes" }}
                                className="xl:col-span-2"
                            >
                                <SalesChart series={overview.series} />
                            </Panel>
                            <PendingTasks overview={overview} />
                        </div>

                        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                            <RecentOrders orders={overview.recentOrders} />
                            <TopProducts products={overview.topProducts} days={days} />
                            <StockAlerts stock={overview.stock} />
                        </div>
                    </>
                )}
            </div>
        </AdminPageWrapper>
    );
}
