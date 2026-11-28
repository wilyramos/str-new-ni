// File: frontend/components/admin/ui/layout/AdminCountBadge.tsx

/** Contador compacto junto al título de una página de listado. */
export default function AdminCountBadge({ value }: { value: number | string }) {
    return (
        <span className="rounded-sm border border-border-primary bg-surface-secondary px-1.5 py-0.5 font-mono text-[10px] font-bold text-text-tertiary">
            {value}
        </span>
    );
}
