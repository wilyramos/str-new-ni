// File: frontend/src/app/(store)/auth/registro/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { Check } from "lucide-react";
import RegisterForm from "@/features/auth/components/auth/RegisterForm";
import { AuthHeading, AuthTabs } from "@/features/auth/components/auth/AuthUI";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";

export async function generateMetadata(): Promise<Metadata> {
    const storeName = (await getStoreSettings()).identity.storeName;
    return {
        title: "Crear cuenta",
        description: `Crea tu cuenta en ${storeName} y guarda tus favoritos, sigue tus pedidos y compra más rápido.`,
    };
}

const BENEFITS = ["Sigue tus pedidos en tiempo real", "Guarda tus favoritos en todos tus dispositivos", "Compra más rápido con tus datos guardados"];

export default function PageRegistro() {
    return (
        <Suspense>
            <AuthTabs />
            <AuthHeading title="Crea tu cuenta" />
            <ul className="space-y-2">
                {BENEFITS.map((b) => (
                    <li key={b} className="flex items-center gap-2 text-sm text-text-secondary">
                        <Check className="size-4 shrink-0 text-text-primary" /> {b}
                    </li>
                ))}
            </ul>
            <RegisterForm />
        </Suspense>
    );
}
