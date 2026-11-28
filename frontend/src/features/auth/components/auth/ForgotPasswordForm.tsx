"use client";
// File: frontend/src/features/auth/components/auth/ForgotPasswordForm.tsx

import { useActionState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { forgotPassword } from "@/features/auth/actions/forgot-password-action";
import type { AuthFormState } from "@/features/auth/schemas/auth";
import { AuthInput, FormAlert, SubmitButton } from "./AuthUI";

export default function ForgotPasswordForm() {
    const [state, formAction] = useActionState<AuthFormState, FormData>(forgotPassword, {});

    if (state.success) {
        return (
            <div className="space-y-5 text-center">
                <MailCheck className="mx-auto size-10 text-text-primary" strokeWidth={1.4} />
                <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-text-primary">Revisa tu correo</h2>
                    <p className="text-sm leading-relaxed text-text-secondary">
                        Si existe una cuenta con <span className="font-medium text-text-primary">{state.success}</span>, recibirás un enlace
                        para restablecer tu contraseña. Mira también en la carpeta de spam.
                    </p>
                </div>
                <Link href="/auth/login" className="inline-block text-sm font-medium text-text-primary underline underline-offset-4">
                    Volver a iniciar sesión
                </Link>
            </div>
        );
    }

    return (
        <form action={formAction} noValidate className="space-y-4">
            {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
            <AuthInput
                id="email"
                name="email"
                type="email"
                label="Correo electrónico"
                autoComplete="email"
                defaultValue={state.values?.email}
                error={state.fieldErrors?.email}
                required
            />
            <SubmitButton pendingLabel="Enviando...">Enviar enlace</SubmitButton>
        </form>
    );
}
