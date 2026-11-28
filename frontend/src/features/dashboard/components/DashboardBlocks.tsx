// File: frontend/src/features/dashboard/components/DashboardBlocks.tsx
// Bloques del resumen del panel (/admin). Componentes de servidor sin estado.

import Link from "next/link";
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    Circle,
    Clock,
    MessageSquareWarning,
    PackageX,
    Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/formatCurrency";
import AdminStatusBadge, { type AdminStatusTone } from "@/components/admin/ui/table/AdminStatusBadge";
import { ORDER_STATUS_LABELS } from "@/features/order/schemas/order.schema";
import { OVERVIEW_DAYS, type Overview, type OverviewDays } from "@/features/dashboard/schemas/dashboard.schema";

// ── Contenedor ────────────────────────────────────────────────────────────

export function Panel({
    title,
    description,
    action,
    children,
    className,
}: {
    title: string;
    description?: string;
    action?: { href: string; label: string };
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <section className={cn("flex flex-col rounded-xl border border-border-primary bg-surface-primary", className)}>
            <header className="flex items-start justify-between gap-3 border-b border-border-primary px-4 py-3">
                <div>
                    <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
                    {description && <p className="text-[11px] text-text-tertiary">{description}</p>}
                </div>
                {action && (
                    <Link href={action.href} className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-brand-accent hover:underline">
                        {action.label} <ArrowRight className="size-3" />
                    </Link>
                )}
            </header>
            <div className="flex-1 p-4">{children}</div>
        </section>
    );
}

function Thumb({ src, alt }: { src: string | null; alt: string }) {
    return (
        <div className="size-9 shrink-0 overflow-hidden rounded-md border border-border-primary bg-surface-secondary">
            {src && (
                // eslint-disable-next-line @next/next/no-img-element -- miniaturas de dominios variables
                <img src={src} alt={alt} className="size-full object-cover" loading="lazy" />
            )}
        </div>
    );
}

function Empty({ children }: { children: React.ReactNode }) {
    return <p className="py-6 text-center text-xs text-text-tertiary">{children}</p>;
}

// ── Selector de periodo ───────────────────────────────────────────────────

export function PeriodSelector({ days }: { days: OverviewDays }) {
    return (
        <div className="inline-flex rounded-lg border border-border-primary bg-surface-primary p-0.5">
            {OVERVIEW_DAYS.map((d) => (
                <Link
                    key={d}
                    href={`/admin?days=${d}`}
                    scroll={false}
                    className={cn(
                        "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                        d === days ? "bg-brand-primary text-text-inverse" : "text-text-secondary hover:bg-surface-secondary",
                    )}
                >
                    {d} días
                </Link>
            ))}
        </div>
    );
}

// ── KPIs ──────────────────────────────────────────────────────────────────

function Change({ value }: { value: number | null }) {
    if (value === null) return <span className="text-[11px] text-text-tertiary">sin datos previos</span>;
    if (value === 0) return <span className="text-[11px] text-text-tertiary">sin cambios</span>;
    const up = value > 0;
    const Icon = up ? ArrowUpRight : ArrowDownRight;
    return (
        <span className={cn("inline-flex items-center gap-0.5 text-[11px] font-semibold", up ? "text-status-success-text" : "text-status-error")}>
            <Icon className="size-3" />
            {Math.abs(value).toLocaleString("es-PE")}%
        </span>
    );
}

export function KpiGrid({ overview }: { overview: Overview }) {
    const { kpis, channels } = overview;
    const items = [
        {
            label: "Ingresos",
            value: formatCurrency(kpis.revenue.value),
            change: kpis.revenue.change,
            hint: `Online ${formatCurrency(channels.online.revenue)} · POS ${formatCurrency(channels.pos.revenue)}`,
        },
        {
            label: "Ventas",
            value: kpis.orders.value.toLocaleString("es-PE"),
            change: kpis.orders.change,
            hint: `${channels.online.count} online · ${channels.pos.count} en tienda`,
        },
        { label: "Ticket promedio", value: formatCurrency(kpis.avgTicket.value), change: kpis.avgTicket.change, hint: "Ingresos ÷ ventas" },
        { label: "Clientes nuevos", value: kpis.newCustomers.value.toLocaleString("es-PE"), change: kpis.newCustomers.change, hint: "Cuentas registradas" },
    ];

    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {items.map((k) => (
                <div key={k.label} className="rounded-xl border border-border-primary bg-surface-primary p-4">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-text-tertiary">{k.label}</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-text-primary md:text-2xl">{k.value}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <Change value={k.change} />
                        <span className="text-[10px] text-text-tertiary">vs. periodo anterior</span>
                    </div>
                    <p className="mt-2 truncate text-[11px] text-text-tertiary" title={k.hint}>{k.hint}</p>
                </div>
            ))}
        </div>
    );
}

// ── Tareas pendientes ─────────────────────────────────────────────────────

export function PendingTasks({ overview }: { overview: Overview }) {
    const { pending, stock } = overview;
    const tasks = [
        { count: pending.toFulfill, label: "Pedidos por despachar", href: "/admin/orders-v2?status=processing", icon: Truck, tone: "info" },
        { count: pending.outOfStock, label: "Pagados sin stock", href: "/admin/orders-v2?status=paid_but_out_of_stock", icon: AlertTriangle, tone: "danger" },
        { count: pending.awaitingPayment, label: "Esperando pago", href: "/admin/orders-v2?status=awaiting_payment", icon: Clock, tone: "warning" },
        { count: pending.pendingClaims, label: "Reclamos abiertos", href: "/admin/claims?estado=Pendiente", icon: MessageSquareWarning, tone: "danger" },
        { count: stock.outCount, label: "Productos agotados", href: "/admin/inventory?filter=out", icon: PackageX, tone: "danger" },
        { count: stock.lowCount, label: `Stock bajo (≤ ${stock.threshold})`, href: "/admin/inventory?filter=low", icon: AlertTriangle, tone: "warning" },
    ] as const;

    const toneClass: Record<string, string> = {
        info: "bg-status-info-light text-status-info",
        warning: "bg-status-warning-light text-status-warning-text",
        danger: "bg-status-error-light text-status-error",
    };

    const open = tasks.filter((t) => t.count > 0);

    return (
        <Panel title="Pendientes" description="Lo que necesita tu atención.">
            {open.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-6 text-center">
                    <CheckCircle2 className="size-6 text-status-success" />
                    <p className="text-xs text-text-secondary">Todo al día. No hay tareas pendientes.</p>
                </div>
            ) : (
                <ul className="-my-1 divide-y divide-border-primary">
                    {open.map(({ count, label, href, icon: Icon, tone }) => (
                        <li key={label}>
                            <Link href={href} className="group flex items-center gap-3 py-2.5">
                                <span className={cn("flex size-8 items-center justify-center rounded-lg", toneClass[tone])}>
                                    <Icon className="size-4" />
                                </span>
                                <span className="flex-1 text-sm text-text-primary">{label}</span>
                                <span className="text-sm font-bold tabular-nums text-text-primary">{count}</span>
                                <ArrowRight className="size-3.5 text-text-tertiary transition-transform group-hover:translate-x-0.5" />
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </Panel>
    );
}

// ── Últimos pedidos ───────────────────────────────────────────────────────

const STATUS_TONE: Record<string, AdminStatusTone> = {
    awaiting_payment: "warning",
    processing: "info",
    shipped: "info",
    delivered: "success",
    canceled: "danger",
    paid_but_out_of_stock: "warning",
};

export function RecentOrders({ orders }: { orders: Overview["recentOrders"] }) {
    return (
        <Panel title="Últimos pedidos" action={{ href: "/admin/orders-v2", label: "Ver todos" }}>
            {orders.length === 0 ? (
                <Empty>Todavía no hay pedidos online.</Empty>
            ) : (
                <ul className="-my-1 divide-y divide-border-primary">
                    {orders.map((o) => (
                        <li key={o.id}>
                            <Link href={`/admin/orders-v2/${o.id}`} className="flex items-center gap-3 py-2.5 hover:opacity-80">
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-text-primary">{o.customer}</p>
                                    <p className="text-[11px] text-text-tertiary">
                                        #{o.orderNumber} · {new Date(o.createdAt).toLocaleString("es-PE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                                    </p>
                                </div>
                                <AdminStatusBadge
                                    label={ORDER_STATUS_LABELS[o.status as keyof typeof ORDER_STATUS_LABELS] ?? o.status}
                                    tone={STATUS_TONE[o.status] ?? "muted"}
                                />
                                <span className="w-24 text-right text-sm font-semibold tabular-nums text-text-primary">{formatCurrency(o.total)}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </Panel>
    );
}

// ── Más vendidos ──────────────────────────────────────────────────────────

export function TopProducts({ products, days }: { products: Overview["topProducts"]; days: number }) {
    const max = Math.max(1, ...products.map((p) => p.quantity));
    return (
        <Panel title="Más vendidos" description={`Tienda online · últimos ${days} días`} action={{ href: "/admin/reports/sales/products", label: "Reporte" }}>
            {products.length === 0 ? (
                <Empty>Sin ventas online en este periodo.</Empty>
            ) : (
                <ul className="space-y-3">
                    {products.map((p) => (
                        <li key={p.productId} className="flex items-center gap-3">
                            <Thumb src={p.imagen} alt={p.nombre} />
                            <div className="min-w-0 flex-1">
                                <Link href={`/admin/products/${p.productId}`} className="block truncate text-sm font-medium text-text-primary hover:underline">
                                    {p.nombre}
                                </Link>
                                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-secondary">
                                    <div className="h-full rounded-full bg-brand-accent" style={{ width: `${(p.quantity / max) * 100}%` }} />
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-semibold tabular-nums">{p.quantity} u.</p>
                                <p className="text-[11px] tabular-nums text-text-tertiary">{formatCurrency(p.revenue)}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </Panel>
    );
}

// ── Stock ─────────────────────────────────────────────────────────────────

export function StockAlerts({ stock }: { stock: Overview["stock"] }) {
    return (
        <Panel title="Alertas de stock" description={`Agotados o con ${stock.threshold} unidades o menos`} action={{ href: "/admin/inventory?filter=low", label: "Inventario" }}>
            {stock.items.length === 0 ? (
                <Empty>Todo el catálogo activo tiene stock suficiente.</Empty>
            ) : (
                <ul className="-my-1 divide-y divide-border-primary">
                    {stock.items.map((p) => (
                        <li key={p.productId} className="flex items-center gap-3 py-2">
                            <Thumb src={p.imagen} alt={p.nombre} />
                            <Link href={`/admin/products/${p.productId}`} className="min-w-0 flex-1 truncate text-sm text-text-primary hover:underline">
                                {p.nombre}
                            </Link>
                            <AdminStatusBadge label={p.stock <= 0 ? "Agotado" : `${p.stock} u.`} tone={p.stock <= 0 ? "danger" : "warning"} />
                        </li>
                    ))}
                </ul>
            )}
        </Panel>
    );
}

// ── Configuración inicial ─────────────────────────────────────────────────

export function SetupChecklist({ steps }: { steps: { label: string; done: boolean; href: string }[] }) {
    const done = steps.filter((s) => s.done).length;
    if (done === steps.length) return null;
    const percent = Math.round((done / steps.length) * 100);

    return (
        <Panel title="Completa la configuración de tu tienda" description={`${done} de ${steps.length} pasos · ${percent}%`}>
            <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-surface-secondary">
                <div className="h-full rounded-full bg-status-success" style={{ width: `${percent}%` }} />
            </div>
            <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                {steps.map((s) => (
                    <li key={s.label}>
                        <Link
                            href={s.href}
                            className={cn(
                                "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-surface-secondary",
                                s.done ? "text-text-tertiary line-through" : "text-text-primary",
                            )}
                        >
                            {s.done ? <CheckCircle2 className="size-4 shrink-0 text-status-success" /> : <Circle className="size-4 shrink-0 text-text-tertiary" />}
                            {s.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </Panel>
    );
}
