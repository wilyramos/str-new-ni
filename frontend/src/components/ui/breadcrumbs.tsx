// File: frontend/src/components/ui/breadcrumbs.tsx
// Ruta de navegación discreta ("Inicio / Mujer / Vestidos") con datos estructurados para Google.

import Link from "next/link";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
    label: string;
    href: string;
}

interface Props {
    items: BreadcrumbItem[];
    current?: string;
    currentHref?: string;
    className?: string;
}

export default function Breadcrumbs({ items, current, currentHref, className }: Props) {
    // Evita duplicar "Inicio" si la página ya lo incluye.
    const trail = items.filter((item, i) => !(i === 0 && item.href === "/"));
    const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL ?? "").replace(/\/+$/, "");
    const lastHref = currentHref ?? trail.at(-1)?.href ?? "/";

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            { label: "Inicio", href: "/" },
            ...trail,
            ...(current ? [{ label: current, href: lastHref }] : []),
        ].map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.label,
            item: `${baseUrl}${item.href}`,
        })),
    };

    return (
        <nav aria-label="Ruta de navegación" className={cn("w-full", className)}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <ol className="flex flex-nowrap items-center gap-1.5 overflow-x-auto whitespace-nowrap text-xs text-text-tertiary scrollbar-none">
                <li>
                    <Link href="/" className="transition-colors hover:text-text-primary">
                        Inicio
                    </Link>
                </li>
                {trail.map((item) => (
                    <li key={`${item.href}-${item.label}`} className="flex items-center gap-1.5">
                        <span aria-hidden="true">/</span>
                        <Link href={item.href} className="transition-colors hover:text-text-primary">
                            {item.label}
                        </Link>
                    </li>
                ))}
                {current && (
                    <li className="flex min-w-0 items-center gap-1.5">
                        <span aria-hidden="true">/</span>
                        <span aria-current="page" className="truncate text-text-primary">
                            {current}
                        </span>
                    </li>
                )}
            </ol>
        </nav>
    );
}
