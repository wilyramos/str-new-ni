// File: frontend/src/components/shared/EmptyState.tsx
// Estado vacío único para la tienda (carrito, favoritos, pedidos, búsquedas sin resultados).

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description?: string;
    action?: { label: string; href: string };
    className?: string;
}

export default function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
    return (
        <div className={cn("mx-auto flex w-full max-w-md flex-col items-center px-4 py-16 text-center", className)}>
            <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-surface-secondary">
                <Icon className="size-7 text-text-tertiary" strokeWidth={1.75} aria-hidden="true" />
            </div>

            <h2 className="text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">{title}</h2>

            {description && <p className="mt-2 text-sm leading-relaxed text-text-secondary">{description}</p>}

            {action && (
                <Button asChild size="lg" className="mt-7">
                    <Link href={action.href}>{action.label}</Link>
                </Button>
            )}
        </div>
    );
}
