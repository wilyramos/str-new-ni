// File: frontend/src/app/(store)/auth/login/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/features/auth/components/auth/LoginForm";
import { AuthHeading, AuthTabs } from "@/features/auth/components/auth/AuthUI";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";

export async function generateMetadata(): Promise<Metadata> {
    const storeName = (await getStoreSettings()).identity.storeName;
    return {
        title: "Iniciar sesión",
        description: `Inicia sesión en tu cuenta de ${storeName} para ver tus pedidos, favoritos y más.`,
    };
}

export default function PageLogin() {
    return (
        <Suspense>
            <AuthTabs />
            <AuthHeading title="Bienvenido de nuevo" subtitle="Inicia sesión para ver tus pedidos, favoritos y comprar más rápido." />
            <LoginForm />
        </Suspense>
    );
}
