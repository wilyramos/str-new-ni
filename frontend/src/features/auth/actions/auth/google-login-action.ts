// File: frontend/src/features/auth/actions/auth/google-login-action.ts
// Acceso con Google: el backend valida la credencial y devuelve nuestro token de sesión.
"use server";

import { redirect } from "next/navigation";
import { homeForRole, safeRedirectPath, setSessionCookie } from "@/features/auth/session";

export async function googleLoginAction({ credential, redirectTo }: { credential: string; redirectTo: string }) {
    if (!credential) return { error: "No se recibió la credencial de Google." };

    let role: string;
    try {
        const res = await fetch(`${process.env.API_URL}/auth/v3/google`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ credential }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.data?.token) {
            return { error: json.message || "No pudimos iniciar sesión con Google." };
        }
        await setSessionCookie(json.data.token);
        role = json.data.user?.rol ?? "cliente";
    } catch {
        return { error: "No pudimos conectar con el servidor. Inténtalo de nuevo." };
    }

    redirect(homeForRole(role, safeRedirectPath(redirectTo)));
}
