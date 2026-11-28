// File: frontend/src/features/auth/actions/create-account-action.ts
"use server";

import { redirect } from "next/navigation";
import { AuthFormState, RegisterSchema, SuccessSchemaRegister, toFieldErrors } from "@/features/auth/schemas/auth";
import { safeRedirectPath, setSessionCookie } from "@/features/auth/session";

export async function createAccountAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
    const values = {
        nombre: formData.get("nombre")?.toString() ?? "",
        email: formData.get("email")?.toString() ?? "",
    };
    const redirectTo = safeRedirectPath(formData.get("redirect"));

    const parsed = RegisterSchema.safeParse({
        ...values,
        password: formData.get("password") ?? "",
        password_confirmation: formData.get("password_confirmation") ?? "",
    });
    if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values };

    try {
        const res = await fetch(`${process.env.API_URL}/auth/v3/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre: parsed.data.nombre, email: parsed.data.email, password: parsed.data.password }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
            return { error: json.message || "No pudimos crear la cuenta.", values };
        }
        const { token } = SuccessSchemaRegister.parse(json.data);
        await setSessionCookie(token);
    } catch {
        return { error: "No pudimos conectar con el servidor. Inténtalo de nuevo.", values };
    }

    redirect(redirectTo);
}
