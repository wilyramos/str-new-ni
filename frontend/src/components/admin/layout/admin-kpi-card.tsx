import React from "react"

type KpiCardProps = {
    title: string
    value: string | number
    icon?: React.ReactNode
}

export default function KpiCard({ title, value, icon }: KpiCardProps) {
    return (
        <div className="p-3 bg-surface-primary rounded-lg border border-border-primary shadow-sm">
            <div className="flex items-center gap-2">
                {icon && <div className="text-status-info">{icon}</div>}
                <div>
                    <p className="text-xs text-text-tertiary">{title}</p>
                    <p className="text-base font-semibold text-text-primary">{value}</p>
                </div>
            </div>
        </div>
    )
}
