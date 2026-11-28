"use client";
// File: frontend/src/features/auth/components/auth/RegisterForm.tsx

import { useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createAccountAction } from "@/features/auth/actions/create-account-action";
import type { AuthFormState } from "@/features/auth/schemas/auth";
import GoogleAuthButton from "./GoogleAuthButton";
import { AuthInput, FormAlert, OrDivider, PasswordInput, SubmitButton } from "./AuthUI";

export default function RegisterForm() {
    const redirectTo = useSearchParams().get("redirect") || "/profile";
    const [state, formAction] = useActionState<AuthFormState, FormData>(createAccountAction, {});
    const [googleError, setGoogleError] = useState<string | null>(null);
    const error = state.error ?? googleError;

    return (
        <div className="space-y-6">
            {error && <FormAlert tone="error">{error}</FormAlert>}

            <form action={formAction} noValidate className="space-y-4">
                <AuthInput
                    id="nombre"
                    name="nombre"
                    label="Nombre y apellidos"
                    autoComplete="name"
                    defaultValue={state.values?.nombre}
                    error={state.fieldErrors?.nombre}
                    required
                />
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
                <PasswordInput
                    id="password"
                    name="password"
                    label="Contraseña"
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
                <input type="hidden" name="redirect" value={redirectTo} />

                <p className="text-xs leading-relaxed text-text-tertiary">
                    Al crear tu cuenta aceptas los{" "}
                    <Link href="/terminos-y-condiciones" className="underline underline-offset-2 hover:text-text-primary">
                        términos y condiciones
                    </Link>{" "}
                    y la{" "}
                    <Link href="/politicas-de-privacidad" className="underline underline-offset-2 hover:text-text-primary">
                        política de privacidad
                    </Link>
                    .
                </p>

                <SubmitButton pendingLabel="Creando cuenta...">Crear cuenta</SubmitButton>
            </form>

            {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
                <>
                    <OrDivider />
                    <GoogleAuthButton redirectTo={redirectTo} text="signup_with" onError={setGoogleError} />
                </>
            )}
        </div>
    );
}
