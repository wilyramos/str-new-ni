"use client";
// File: frontend/src/components/admin/AdminSidebar.tsx
// Menú del panel: una sola lista plana y agrupada, igual en escritorio (fijo) y en móvil (cajón).
// Sin submenús ni modo colapsado: cada enlace va directo a su pantalla.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
    AlertCircle,
    BadgePercent,
    BarChart3,
    Boxes,
    Building2,
    ExternalLink,
    FileText,
    FolderOpen,
    Images,
    LayoutDashboard,
    LayoutTemplate,
    Megaphone,
    Menu,
    MonitorSmartphone,
    Receipt,
    Settings,
    Shirt,
    SlidersHorizontal,
    Sparkles,
    Tag,
    Type,
    UserCircle,
    Users,
} from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { User } from "@/features/user/schemas/user.schema";
import AdminMenu from "./AdminMenu";
import Logo from "../shared/Logo";

interface NavLink {
    href: string;
    label: string;
    icon: LucideIcon;
    /** Abre en otra pestaña (p. ej. la tienda o el punto de venta). */
    external?: boolean;
}

interface NavGroup {
    title: string;
    links: NavLink[];
}

/** Estructura del panel. Para añadir una pantalla basta con añadir una línea aquí. */
export const ADMIN_NAV: NavGroup[] = [
    {
        title: "General",
        links: [{ href: "/admin", label: "Resumen", icon: LayoutDashboard }],
    },
    {
        title: "Ventas",
        links: [
            { href: "/admin/orders-v2", label: "Pedidos", icon: Receipt },
            { href: "/pos", label: "Punto de venta", icon: MonitorSmartphone, external: true },
            { href: "/admin/discounts", label: "Descuentos", icon: BadgePercent },
            { href: "/admin/claims", label: "Reclamos", icon: AlertCircle },
        ],
    },
    {
        title: "Catálogo",
        links: [
            { href: "/admin/products", label: "Productos", icon: Shirt },
            { href: "/admin/categorys", label: "Categorías", icon: Tag },
            { href: "/admin/brands", label: "Marcas", icon: Building2 },
            { href: "/admin/attributes", label: "Atributos", icon: SlidersHorizontal },
            { href: "/admin/collections", label: "Colecciones", icon: Sparkles },
            { href: "/admin/inventory", label: "Inventario", icon: Boxes },
        ],
    },
    {
        title: "Tienda online",
        links: [
            { href: "/admin/slider", label: "Banners", icon: Images },
            { href: "/admin/sections", label: "Portada", icon: LayoutTemplate },
            { href: "/admin/advertisements", label: "Avisos", icon: Megaphone },
            { href: "/admin/content", label: "Textos", icon: Type },
            { href: "/admin/pages", label: "Páginas", icon: FileText },
            { href: "/admin/media", label: "Medios", icon: FolderOpen },
        ],
    },
    {
        title: "Clientes y análisis",
        links: [
            { href: "/admin/users", label: "Clientes y usuarios", icon: Users },
            { href: "/admin/reports", label: "Reportes", icon: BarChart3 },
        ],
    },
    {
        title: "Configuración",
        links: [
            { href: "/admin/settings", label: "Tienda", icon: Settings },
            { href: "/admin/profile", label: "Mi perfil", icon: UserCircle },
            { href: "/", label: "Ver tienda", icon: ExternalLink, external: true },
        ],
    },
];

/** Enlace activo: el de ruta más larga que coincide (así /admin/products/new no marca "Resumen"). */
function activeHref(pathname: string): string | undefined {
    const all = ADMIN_NAV.flatMap((g) => g.links.map((l) => l.href));
    return all
        .filter((href) => !href.startsWith("/pos") && (pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`)) || (href === "/admin" && pathname === "/admin")))
        .sort((a, b) => b.length - a.length)[0];
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
    const pathname = usePathname();
    const current = activeHref(pathname);

    return (
        <nav aria-label="Panel de administración" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
            {ADMIN_NAV.map((group) => (
                <div key={group.title}>
                    <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-text-tertiary">{group.title}</p>
                    <ul className="space-y-0.5">
                        {group.links.map((link) => {
                            const Icon = link.icon;
                            const isActive = !link.external && link.href === current;
                            return (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        target={link.external ? "_blank" : undefined}
                                        rel={link.external ? "noopener noreferrer" : undefined}
                                        onClick={onNavigate}
                                        aria-current={isActive ? "page" : undefined}
                                        className={cn(
                                            "flex h-9 items-center gap-3 rounded-lg px-2.5 text-sm transition-colors",
                                            isActive
                                                ? "bg-surface-secondary font-medium text-text-primary"
                                                : "text-text-secondary hover:bg-surface-secondary/60 hover:text-text-primary",
                                        )}
                                    >
                                        <Icon className={cn("size-4 shrink-0", isActive ? "text-text-primary" : "text-text-tertiary")} strokeWidth={1.75} />
                                        <span className="truncate">{link.label}</span>
                                        {link.external && <ExternalLink className="ml-auto size-3 shrink-0 text-text-tertiary" />}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    );
}

/** Menú fijo a la izquierda (escritorio). */
export function AdminSidebar({ user }: { user: User }) {
    return (
        <aside className="flex h-full w-60 flex-col border-r border-border-primary bg-surface-primary">
            <div className="flex h-14 shrink-0 items-center border-b border-border-primary px-4">
                <Logo />
            </div>
            <NavList />
            <div className="shrink-0 border-t border-border-primary p-2">
                <AdminMenu user={user} />
            </div>
        </aside>
    );
}

/** Mismo menú dentro de un cajón (móvil). */
export function MobileSidebar({ user }: { user: User }) {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <button type="button" className="rounded-lg p-2 text-text-tertiary transition-colors hover:bg-surface-secondary hover:text-text-primary" aria-label="Abrir menú">
                    <Menu className="size-5" />
                </button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-64 flex-col p-0">
                <VisuallyHidden>
                    <SheetTitle>Menú de navegación</SheetTitle>
                </VisuallyHidden>
                <div className="flex h-14 shrink-0 items-center border-b border-border-primary px-4">
                    <Logo />
                </div>
                <NavList onNavigate={() => setOpen(false)} />
                <div className="shrink-0 border-t border-border-primary p-2">
                    <AdminMenu user={user} />
                </div>
            </SheetContent>
        </Sheet>
    );
}

export default AdminSidebar;
