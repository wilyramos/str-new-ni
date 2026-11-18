"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    RiServiceLine, RiServiceFill, RiExternalLinkLine
} from "react-icons/ri";
import { MdCookie, MdOutlineCookie } from "react-icons/md";
import { cn } from "@/lib/utils";
import { Muted } from "@/components/ui/typography";

export default function SidebarPages() {
    const pathname = usePathname();

    const legalNav = [
        {
            name: "Términos y Condiciones",
            href: "/terminos-y-condiciones",
            icon: RiServiceLine,
            iconFill: RiServiceFill
        },
        {
            name: "Política de cookies",
            href: "/cookies",
            icon: MdOutlineCookie,
            iconFill: MdCookie
        },
        {
            name: "Políticas de Cambios y Devoluciones",
            href: "/politicas-de-cambios-y-devoluciones",
            icon: RiServiceLine,
            iconFill: RiServiceFill
        }
    ];

    return (
        <>
            {/* 📌 Desktop Sidebar */}
            <aside className="sticky top-24 hidden md:flex md:flex-col w-64 h-fit bg-surface-primary select-none shrink-0">
                <nav className="flex-1 pr-6 border-r border-border-primary space-y-6">
                    <div>
                        <Muted className="px-3 mb-3 text-[10px] font-black uppercase tracking-[0.15em]">
                            Información Legal
                        </Muted>
                        
                        <div className="space-y-1">
                            {legalNav.map((item) => {
                                const isActive = pathname === item.href;
                                const Icon = isActive ? item.iconFill : item.icon;

                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        prefetch={false}
                                        className={cn(
                                            "flex items-center gap-3 px-3 py-2 rounded-[var(--radius-sm)] text-xs font-bold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-accent",
                                            isActive
                                                ? "text-action-cta bg-surface-secondary"
                                                : "text-text-tertiary hover:bg-surface-secondary hover:text-text-primary"
                                        )}
                                    >
                                        <Icon className={cn("w-4 h-4 shrink-0 transition-transform duration-200", isActive ? "text-action-cta scale-105" : "text-text-tertiary")} />
                                        <span>{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    <div className="pt-2 border-t border-border-primary/60">
                        <Link
                            href="/hc"
                            prefetch={false}
                            className="flex items-center justify-between px-3 py-2.5 rounded-[var(--radius-sm)] bg-surface-secondary border border-border-primary group hover:border-border-strong transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
                        >
                            <span className="text-xs font-bold text-text-primary">
                                Centro de ayuda
                            </span>
                            <RiExternalLinkLine className="w-3.5 h-3.5 text-text-tertiary group-hover:text-text-primary transition-colors" />
                        </Link>
                    </div>
                </nav>
            </aside>

            {/* 📌 Mobile Bottom Nav */}
            <aside className="md:hidden fixed bottom-0 left-0 right-0 bg-surface-primary/80 backdrop-blur-md border-t border-border-primary z-50 pb-safe shadow-lg select-none text-text-primary">
                <nav className="flex justify-around items-center h-14 px-1">
                    {legalNav.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = isActive ? item.iconFill : item.icon;

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                prefetch={false}
                                className={cn(
                                    "flex flex-col items-center justify-center gap-0.5 w-full h-full outline-none transition-colors",
                                    isActive ? "text-action-cta" : "text-text-tertiary hover:text-text-primary"
                                )}
                            >
                                <Icon className="w-4 h-4 shrink-0" />
                                <span className="text-[9px] font-black tracking-tight uppercase">
                                    {item.name.split(" ")[0]}
                                </span>
                            </Link>
                        );
                    })}

                    <Link
                        href="/hc"
                        prefetch={false}
                        className="flex flex-col items-center justify-center gap-0.5 w-full h-full text-text-tertiary hover:text-text-primary outline-none transition-colors"
                    >
                        <RiExternalLinkLine className="w-4 h-4 shrink-0" />
                        <span className="text-[9px] font-black tracking-tight uppercase">Ayuda</span>
                    </Link>
                </nav>
            </aside>
        </>
    );
}