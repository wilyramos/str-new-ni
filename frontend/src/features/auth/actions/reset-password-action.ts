// File: frontend/src/features/auth/actions/reset-password-action.ts
"use server";

import { AuthFormState, resetPasswordSchema, toFieldErrors } from "@/features/auth/schemas/auth";

export async function resetPassword(token: string, _prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
    const parsed = resetPasswordSchema.safeParse({
        password: formData.get("password") ?? "",
        password_confirmation: formData.get("password_confirmation") ?? "",
    });
    if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error) };

    try {
        const res = await fetch(`${process.env.API_URL}/auth/v3/reset-password/${encodeURIComponent(token)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password: parsed.data.password }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) return { error: json.message || "El enlace no es válido o ha caducado." };
        return { success: json.message || "Contraseña actualizada." };
    } catch {
        return { error: "No pudimos conectar con el servidor. Inténtalo de nuevo." };
    }
}
