// File: frontend/src/features/auth/session.ts
// Utilidades de sesión compartidas por login, registro y Google.
import "server-only";

import { cookies } from "next/headers";

export const SESSION_COOKIE = "ecommerce-token";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

/** Guarda el token con las mismas opciones seguras en todos los flujos de acceso. */
export async function setSessionCookie(token: string) {
    (await cookies()).set({
        name: SESSION_COOKIE,
        value: token,
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: THIRTY_DAYS,
    });
}

/**
 * Solo permite redirigir a rutas internas ("/profile", "/checkout?x=1").
 * Evita redirecciones abiertas del tipo ?redirect=https://otro-sitio.com o //otro-sitio.com.
 */
export function safeRedirectPath(value: unknown, fallback = "/profile"): string {
    if (typeof value !== "string") return fallback;
    const path = value.trim();
    if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return fallback;
    return path;
}

/** Destino tras iniciar sesión según el rol. */
export function homeForRole(role: string, redirectTo: string): string {
    if (role === "administrador") return "/admin";
    if (role === "vendedor") return "/pos";
    return redirectTo;
}
