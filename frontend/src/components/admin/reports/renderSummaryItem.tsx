import React from 'react';



export default function renderSummaryItem(title: string, value: string | number, icon?: React.ReactNode) {
    return (
        <div className="border p-4 rounded-2xl flex items-center gap-3">
            {icon}
            <div>
                <div className="text-xs text-text-tertiary">{title}</div>
                <div className="text-sm font-semibold">{value}</div>
            </div>
        </div>
    );
}