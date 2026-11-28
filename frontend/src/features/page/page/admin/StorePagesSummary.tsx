// File: frontend/src/features/page/page/admin/StorePagesSummary.tsx
// Rutas fijas de la tienda que se pueden reemplazar con una página del CMS.

import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import AdminStatusBadge from "@/components/admin/ui/table/AdminStatusBadge";
import type { StorePageRoute } from "@/features/page/public/store-pages";

export default function StorePagesSummary({ pages }: { pages: (StorePageRoute & { customized: boolean })[] }) {
    return (
        <section className="rounded-xl border border-border-primary bg-surface-primary">
            <header className="border-b border-border-primary px-4 py-3">
                <h2 className="text-sm font-semibold text-text-primary">Páginas de la tienda</h2>
                <p className="text-[11px] text-text-tertiary">
                    Crea una página activa con el slug indicado para reemplazar el texto por defecto. Si la desactivas, vuelve el texto por defecto.
                </p>
            </header>
            <ul className="grid divide-y divide-border-primary sm:grid-cols-2 sm:divide-y-0">
                {pages.map((p) => (
                    <li key={p.path} className="flex items-center gap-3 border-border-primary px-4 py-2.5 sm:border-b">
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-text-primary">{p.label}</p>
                            <a href={p.path} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-text-tertiary hover:text-text-primary">
                                {p.path} <ExternalLink className="size-3" />
                            </a>
                        </div>
                        {p.customized ? (
                            <AdminStatusBadge label="Personalizada" tone="success" />
                        ) : (
                            <>
                                <AdminStatusBadge label="Texto por defecto" tone="muted" />
                                <Link
                                    href={`/admin/pages/new?slug=${p.slug}&title=${encodeURIComponent(p.label.replace(/^Centro de ayuda · /, ""))}`}
                                    className="inline-flex items-center gap-1 text-xs font-medium text-brand-accent hover:underline"
                                >
                                    <Plus className="size-3" /> Crear
                                </Link>
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}
