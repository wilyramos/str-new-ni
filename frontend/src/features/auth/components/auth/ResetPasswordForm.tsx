"use client";
// File: frontend/src/features/auth/components/auth/ResetPasswordForm.tsx

import { useActionState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { resetPassword } from "@/features/auth/actions/reset-password-action";
import type { AuthFormState } from "@/features/auth/schemas/auth";
import { FormAlert, PasswordInput, SubmitButton } from "./AuthUI";

export default function ResetPasswordForm({ token }: { token: string }) {
    const [state, formAction] = useActionState<AuthFormState, FormData>(resetPassword.bind(null, token), {});

    if (state.success) {
        return (
            <div className="space-y-5 text-center">
                <CheckCircle2 className="mx-auto size-10 text-status-success" strokeWidth={1.4} />
                <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-text-primary">Contraseña actualizada</h2>
                    <p className="text-sm text-text-secondary">Ya puedes iniciar sesión con tu nueva contraseña.</p>
                </div>
                <Link
                    href="/auth/login"
                    className="flex h-12 w-full items-center justify-center rounded-lg bg-button-primary-bg text-sm font-medium text-button-primary-text hover:bg-button-primary-hover"
                >
                    Iniciar sesión
                </Link>
            </div>
        );
    }

    return (
        <form action={formAction} noValidate className="space-y-4">
            {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
            <PasswordInput
                id="password"
                name="password"
                label="Nueva contraseña"
                autoComplete="new-password"
                hint="Mínimo 6 caracteres."
                error={state.fieldErrors?.password}
                required
            />
            <PasswordInput
                id="password_confirmation"
                name="password_confirmation"
                label="Repite la contraseña"
                autoComplete="new-password"
                error={state.fieldErrors?.password_confirmation}
                required
            />
            <SubmitButton pendingLabel="Guardando...">Guardar contraseña</SubmitButton>
        </form>
    );
}
