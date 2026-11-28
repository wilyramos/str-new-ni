"use client";
// File: frontend/src/features/auth/components/auth/LoginForm.tsx

import { useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authenticateUserAction } from "@/features/auth/actions/authenticate-user-action";
import type { AuthFormState } from "@/features/auth/schemas/auth";
import GoogleAuthButton from "./GoogleAuthButton";
import { AuthInput, FormAlert, OrDivider, PasswordInput, SubmitButton } from "./AuthUI";

export default function LoginForm() {
    const redirectTo = useSearchParams().get("redirect") || "/profile";
    const [state, formAction] = useActionState<AuthFormState, FormData>(authenticateUserAction, {});
    const [googleError, setGoogleError] = useState<string | null>(null);
    const error = state.error ?? googleError;

    return (
        <div className="space-y-6">
            {error && <FormAlert tone="error">{error}</FormAlert>}

            <form action={formAction} noValidate className="space-y-4">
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
                    autoComplete="current-password"
                    error={state.fieldErrors?.password}
                    required
                />
                <div className="flex justify-end">
                    <Link href="/auth/forgot-password" className="text-sm text-text-secondary underline underline-offset-4 hover:text-text-primary">
                        ¿Olvidaste tu contraseña?
                    </Link>
                </div>
                <input type="hidden" name="redirect" value={redirectTo} />
                <SubmitButton pendingLabel="Iniciando sesión...">Iniciar sesión</SubmitButton>
            </form>

            {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
                <>
                    <OrDivider />
                    <GoogleAuthButton redirectTo={redirectTo} text="signin_with" onError={setGoogleError} />
                </>
            )}
        </div>
    );
}
