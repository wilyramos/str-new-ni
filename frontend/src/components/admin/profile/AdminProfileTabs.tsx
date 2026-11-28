// File: frontend/components/admin/profile/AdminProfileTabs.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiLock, FiUser } from "react-icons/fi";
import { cn } from "@/lib/utils";

const TABS = [
    { href: "/admin/profile", label: "Datos personales", icon: FiUser },
    { href: "/admin/profile/change-password", label: "Cambiar contraseña", icon: FiLock },
] as const;

/** Navegación entre las secciones del perfil del administrador. */
export default function AdminProfileTabs() {
    const pathname = usePathname();

    return (
        <nav aria-label="Secciones del perfil" className="flex items-center gap-1 border-b border-border-primary">
            {TABS.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                    <Link
                        key={href}
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            "-mb-px flex items-center gap-2 border-b-2 px-3 py-2 text-sm transition-colors",
                            active
                                ? "border-brand-accent font-semibold text-text-primary"
                                : "border-transparent text-text-tertiary hover:text-text-primary",
                        )}
                    >
                        <Icon className="text-base" />
                        {label}
                    </Link>
                );
            })}
        </nav>
    );
}
