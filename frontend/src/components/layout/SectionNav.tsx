"use client";
// File: frontend/src/components/layout/SectionNav.tsx
// Menú de sección (centro de ayuda, páginas legales): lista lateral en escritorio y
// chips desplazables en móvil. Mismo diseño en todas las secciones.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export interface SectionNavItem {
    label: string;
    href: string;
    icon?: React.ReactNode;
}

export default function SectionNav({ title, items }: { title: string; items: SectionNavItem[] }) {
    const pathname = usePathname();
    const isActive = (href: string) => pathname === href;

    return (
        <nav aria-label={title}>
            {/* Móvil: chips */}
            <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 pt-6 scrollbar-none lg:hidden">
                {items.map((item) => (
                    <li key={item.href} className="shrink-0">
                        <Link
                            href={item.href}
                            aria-current={isActive(item.href) ? "page" : undefined}
                            className={cn(
                                "inline-flex h-9 items-center rounded-full border px-4 text-sm transition-colors",
                                isActive(item.href)
                                    ? "border-text-primary bg-text-primary text-text-inverse"
                                    : "border-border-primary text-text-secondary hover:border-text-primary hover:text-text-primary",
                            )}
                        >
                            {item.label}
                        </Link>
                    </li>
                ))}
            </ul>

            {/* Escritorio: lista lateral */}
            <div className="sticky top-28 hidden pt-6 lg:block">
                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-text-tertiary">{title}</p>
                <ul className="space-y-0.5">
                    {items.map((item) => (
                        <li key={item.href}>
                            <Link
                                href={item.href}
                                aria-current={isActive(item.href) ? "page" : undefined}
                                className={cn(
                                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                                    isActive(item.href)
                                        ? "bg-surface-secondary font-medium text-text-primary"
                                        : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary",
                                )}
                            >
                                {item.icon && <span className="flex size-4 shrink-0 items-center justify-center">{item.icon}</span>}
                                {item.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </nav>
    );
}
