"use client";
// File: frontend/src/features/auth/components/auth/PasswordResetHandler.tsx
// Lee el token del enlace del correo (?token=...) y muestra el formulario o un aviso.

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ResetPasswordForm from "./ResetPasswordForm";
import { FormAlert } from "./AuthUI";

export default function PasswordResetHandler() {
    const token = useSearchParams().get("token");

    if (!token) {
        return (
            <div className="space-y-4">
                <FormAlert tone="error">El enlace de recuperación no es válido o ha caducado.</FormAlert>
                <Link href="/auth/forgot-password" className="inline-block text-sm font-medium text-text-primary underline underline-offset-4">
                    Solicitar un enlace nuevo
                </Link>
            </div>
        );
    }

    return <ResetPasswordForm token={token} />;
}
