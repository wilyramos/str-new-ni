"use client";
// File: frontend/src/features/dashboard/components/SalesChart.tsx

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "@/utils/formatCurrency";
import type { Overview } from "@/features/dashboard/schemas/dashboard.schema";

const SERIES = [
    { key: "online", label: "Tienda online", color: "var(--brand-accent)" },
    { key: "pos", label: "Punto de venta", color: "var(--brand-primary)" },
] as const;

function shortDate(iso: string) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("es-PE", { day: "2-digit", month: "short" });
}

function compactCurrency(value: number) {
    return new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export default function SalesChart({ series }: { series: Overview["series"] }) {
    const hasData = series.some((p) => p.online > 0 || p.pos > 0);

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-text-secondary">
                {SERIES.map((s) => (
                    <span key={s.key} className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
                        {s.label}
                    </span>
                ))}
            </div>

            {hasData ? (
                <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <defs>
                            {SERIES.map((s) => (
                                <linearGradient key={s.key} id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor={s.color} stopOpacity={0.25} />
                                    <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
                                </linearGradient>
                            ))}
                        </defs>
                        <CartesianGrid vertical={false} stroke="var(--border-primary)" strokeDasharray="3 3" />
                        <XAxis
                            dataKey="date"
                            tickFormatter={shortDate}
                            tick={{ fontSize: 11, fill: "var(--text-tertiary)" }}
                            axisLine={false}
                            tickLine={false}
                            minTickGap={24}
                        />
                        <YAxis
                            tickFormatter={compactCurrency}
                            tick={{ fontSize: 11, fill: "var(--text-tertiary)" }}
                            axisLine={false}
                            tickLine={false}
                            width={64}
                        />
                        <Tooltip
                            labelFormatter={(label: string) => shortDate(label)}
                            formatter={(value: number, name: string) => [
                                formatCurrency(value),
                                SERIES.find((s) => s.key === name)?.label ?? name,
                            ]}
                            contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: "var(--border-primary)" }}
                        />
                        {SERIES.map((s) => (
                            <Area
                                key={s.key}
                                type="monotone"
                                dataKey={s.key}
                                stackId="ventas"
                                stroke={s.color}
                                strokeWidth={2}
                                fill={`url(#fill-${s.key})`}
                            />
                        ))}
                    </AreaChart>
                </ResponsiveContainer>
            ) : (
                <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed border-border-primary text-xs text-text-tertiary">
                    Aún no hay ventas en este periodo.
                </div>
            )}
        </div>
    );
}
