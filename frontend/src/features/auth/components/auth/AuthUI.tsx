"use client";
// File: frontend/src/features/auth/components/auth/AuthUI.tsx
// Piezas comunes de las pantallas de acceso: pestañas, encabezado, avisos, contraseña y botón.

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Conserva ?redirect= al pasar entre login y registro. */
export function useRedirectQuery() {
    const redirect = useSearchParams().get("redirect");
    return redirect ? `?redirect=${encodeURIComponent(redirect)}` : "";
}

export function AuthTabs() {
    const pathname = usePathname();
    const query = useRedirectQuery();
    const tabs = [
        { href: "/auth/login", label: "Iniciar sesión" },
        { href: "/auth/registro", label: "Crear cuenta" },
    ];
    return (
        <nav aria-label="Acceso" className="grid grid-cols-2 border-b border-border-primary">
            {tabs.map((t) => {
                const active = pathname === t.href;
                return (
                    <Link
                        key={t.href}
                        href={`${t.href}${query}`}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            "-mb-px border-b-2 py-3 text-center text-sm font-medium transition-colors",
                            active ? "border-text-primary text-text-primary" : "border-transparent text-text-tertiary hover:text-text-primary",
                        )}
                    >
                        {t.label}
                    </Link>
                );
            })}
        </nav>
    );
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: React.ReactNode }) {
    return (
        <header className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-[28px]">{title}</h1>
            {subtitle && <p className="text-sm leading-relaxed text-text-secondary">{subtitle}</p>}
        </header>
    );
}

export function FormAlert({ tone, children }: { tone: "error" | "success"; children: React.ReactNode }) {
    const Icon = tone === "error" ? AlertCircle : CheckCircle2;
    return (
        <div
            role={tone === "error" ? "alert" : "status"}
            className={cn(
                "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm",
                tone === "error" ? "border-status-error/30 bg-status-error-light text-status-error" : "border-status-success/30 bg-status-success-light text-status-success-text",
            )}
        >
            <Icon className="mt-0.5 size-4 shrink-0" />
            <div>{children}</div>
        </div>
    );
}

/** Campo de texto con el estilo de acceso (esquinas rectas). */
export function AuthInput(props: InputProps) {
    return <Input {...props} className={cn("rounded-lg", props.className)} />;
}

/** Contraseña con botón para mostrar u ocultar. */
export function PasswordInput({ hint, ...props }: InputProps & { hint?: string }) {
    const [visible, setVisible] = useState(false);
    return (
        <div className="space-y-1">
            <div className="relative">
                <AuthInput {...props} type={visible ? "text" : "password"} className="pr-11" />
                <button
                    type="button"
                    onClick={() => setVisible((v) => !v)}
                    className="absolute right-1 top-1 flex size-10 items-center justify-center text-text-tertiary hover:text-text-primary"
                    aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
                    aria-pressed={visible}
                >
                    {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
            </div>
            {hint && !props.error && <p className="text-xs text-text-tertiary">{hint}</p>}
        </div>
    );
}

/** Botón principal que muestra el estado de envío del formulario. */
export function SubmitButton({ children, pendingLabel }: { children: React.ReactNode; pendingLabel: string }) {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-button-primary-bg text-sm font-medium text-button-primary-text transition-colors hover:bg-button-primary-hover disabled:opacity-60"
        >
            {pending && <Loader2 className="size-4 animate-spin" />}
            {pending ? pendingLabel : children}
        </button>
    );
}

export function OrDivider({ label = "o" }: { label?: string }) {
    return (
        <div className="flex items-center gap-3 text-xs text-text-tertiary">
            <span className="h-px flex-1 bg-border-primary" />
            {label}
            <span className="h-px flex-1 bg-border-primary" />
        </div>
    );
}
