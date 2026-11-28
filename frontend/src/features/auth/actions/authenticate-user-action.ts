// File: frontend/src/features/auth/actions/authenticate-user-action.ts
"use server";

import { redirect } from "next/navigation";
import { AuthFormState, LoginSchema, SuccessSchemaLogin, toFieldErrors } from "@/features/auth/schemas/auth";
import { homeForRole, safeRedirectPath, setSessionCookie } from "@/features/auth/session";

export async function authenticateUserAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
    const values = { email: formData.get("email")?.toString() ?? "" };
    const redirectTo = safeRedirectPath(formData.get("redirect"));

    const parsed = LoginSchema.safeParse({ email: values.email, password: formData.get("password") });
    if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values };

    let role: string;
    try {
        const res = await fetch(`${process.env.API_URL}/auth/v3/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(parsed.data),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
            return { error: json.message || "Correo o contraseña incorrectos.", values };
        }
        const data = SuccessSchemaLogin.parse(json.data);
        await setSessionCookie(data.token);
        role = data.user.rol;
    } catch {
        return { error: "No pudimos conectar con el servidor. Inténtalo de nuevo.", values };
    }

    // redirect() fuera del try: lanza una excepción controlada por Next.
    redirect(homeForRole(role, redirectTo));
}
