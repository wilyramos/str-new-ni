// File: frontend/src/app/(store)/auth/reset-password/page.tsx
// Destino del enlace del correo de recuperación (backend/src/emails/auth-email.ts).
import type { Metadata } from "next";
import { Suspense } from "react";
import PasswordResetHandler from "@/features/auth/components/auth/PasswordResetHandler";
import { AuthHeading } from "@/features/auth/components/auth/AuthUI";

export const metadata: Metadata = {
    title: "Nueva contraseña",
    robots: { index: false },
};

export default function ResetPasswordPage() {
    return (
        <>
            <AuthHeading title="Crea una nueva contraseña" subtitle="Elige una contraseña que no uses en otros sitios." />
            <Suspense fallback={<p className="text-sm text-text-tertiary">Verificando enlace...</p>}>
                <PasswordResetHandler />
            </Suspense>
        </>
    );
}
