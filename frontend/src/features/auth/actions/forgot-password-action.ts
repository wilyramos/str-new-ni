// File: frontend/src/features/auth/actions/forgot-password-action.ts
"use server";

import { AuthFormState, ForgotPasswordSchema, toFieldErrors } from "@/features/auth/schemas/auth";

export async function forgotPassword(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
    const values = { email: formData.get("email")?.toString() ?? "" };
    const parsed = ForgotPasswordSchema.safeParse(values);
    if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values };

    try {
        const res = await fetch(`${process.env.API_URL}/auth/v3/forgot-password`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(parsed.data),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) return { error: json.message || "No pudimos enviar el correo.", values };
        return { success: parsed.data.email, values };
    } catch {
        return { error: "No pudimos conectar con el servidor. Inténtalo de nuevo.", values };
    }
}
