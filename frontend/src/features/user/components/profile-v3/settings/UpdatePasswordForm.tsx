// File: frontend/src/components/profile-v3/settings/UpdatePasswordForm.tsx
"use client";

import { useActionState, useEffect, useRef } from "react";
import { updatePasswordAction } from "@/features/auth/actions/auth-v3.actions";
import { Input } from "@/components/ui/input";

export function UpdatePasswordForm() {
    const formRef = useRef<HTMLFormElement>(null);
    const [state, formAction, isPending] = useActionState(updatePasswordAction, null);

    // Resetea el formulario cuando la actualización es exitosa
    useEffect(() => {
        if (state?.ok) {
            formRef.current?.reset();
        }
    }, [state]);

    return (
        <form ref={formRef} action={formAction} className="max-w-md space-y-4 w-full">
            {/* Mensaje de Éxito */}
            {state?.ok && (
                <div className="rounded-radius-sm bg-status-success-light border border-status-success p-3 text-sm font-medium text-status-success-text">
                    {state.message}
                </div>
            )}

            {/* Mensaje de Error General */}
            {state?.error && !state.ok && (
                <div className="rounded-radius-sm bg-status-error-light border border-status-error p-3 text-sm font-medium text-status-error">
                    {state.error}
                </div>
            )}

            {/* Campos de Contraseña usando Input */}
            <div className="space-y-4">
                <Input
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    label="Contraseña actual"
                    disabled={isPending}
                    error={state?.errors?.currentPassword?.[0]}
                />

                <Input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    label="Nueva contraseña"
                    disabled={isPending}
                    error={state?.errors?.newPassword?.[0]}
                />

                <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    label="Confirmar nueva contraseña"
                    disabled={isPending}
                    error={state?.errors?.confirmPassword?.[0]}
                />
            </div>

            <button
                type="submit"
                disabled={isPending}
                className="mt-6 flex w-full sm:w-auto items-center justify-center rounded-radius-md bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isPending ? "Actualizando..." : "Actualizar Contraseña"}
            </button>
        </form>
    );
}