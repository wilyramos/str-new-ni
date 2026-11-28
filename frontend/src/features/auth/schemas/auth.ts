// src/schemas/auth.ts
// Contratos de autenticación: registro, login, recuperación y validación de token.
import { z } from 'zod';

/* ============================================================
    AUTENTICACIÓN Y USUARIOS
============================================================ */

// ---------- Registro ----------
export const RegisterSchema = z.object({
    nombre: z.string().trim().min(2, { message: 'Escribe tu nombre' }).max(80, { message: 'Máximo 80 caracteres' }),
    email: z.string().trim().toLowerCase().email({ message: 'Introduce un correo electrónico válido' }),
    password: z.string().min(6, { message: 'Usa al menos 6 caracteres' }),
    password_confirmation: z.string(),
}).refine((data) => data.password === data.password_confirmation, {
    message: 'Las contraseñas no coinciden',
    path: ['password_confirmation'],
});

// ---------- Registro en Checkout ----------
export const CheckoutRegisterSchema = z.object({
    nombre: z.string().min(1, { message: 'El nombre es obligatorio' }),
    apellidos: z.string().min(1, { message: 'Los apellidos son obligatorios' }),
    tipoDocumento: z.enum(['DNI', 'RUC', 'CE']),
    numeroDocumento: z.string().min(1, { message: 'El número de documento es obligatorio' }),
    email: z.string().email({ message: 'Email no válido' }),
    telefono: z.string()
        .min(1, { message: 'El teléfono es obligatorio' })
        .regex(/^[0-9]{9}$/, { message: 'Debe contener 9 dígitos numéricos' }),
});

// ---------- Login ----------
// El login no exige longitud mínima: solo que haya contraseña (la regla aplica al crearla).
export const LoginSchema = z.object({
    email: z.string().trim().toLowerCase().email({ message: 'Introduce un correo electrónico válido' }),
    password: z.string().min(1, { message: 'Escribe tu contraseña' }),
});

// ---------- Respuestas de éxito ----------
export const SuccessSchemaRegister = z.object({
    message: z.string(),
    userId: z.string(),
    token: z.string(),
});

// Forma real de /auth/v3/login: { token, user: { rol, ... } }
export const SuccessSchemaLogin = z.object({
    token: z.string(),
    user: z.object({
        rol: z.enum(['cliente', 'administrador', 'vendedor']),
    }).passthrough(),
});

export const SuccessSchemaForgotPassword = z.object({
    message: z.string(),
});

// ---------- Reset password ----------
export const resetPasswordSchema = z.object({
    password: z.string().min(6, { message: 'Usa al menos 6 caracteres' }),
    password_confirmation: z.string(),
}).refine((data) => data.password === data.password_confirmation, {
    message: 'Las contraseñas no coinciden',
    path: ['password_confirmation'],
});

/** Estado común de los formularios de acceso: error general, errores por campo y valores enviados. */
export interface AuthFormState {
    error?: string;
    success?: string;
    fieldErrors?: Record<string, string>;
    values?: Record<string, string>;
}

/** Primer mensaje de cada campo de un ZodError. */
export function toFieldErrors(error: z.ZodError): Record<string, string> {
    const out: Record<string, string> = {};
    for (const issue of error.issues) {
        const key = String(issue.path[0] ?? 'form');
        out[key] ??= issue.message;
    }
    return out;
}

export const ForgotPasswordSchema = z.object({
    email: z.string().trim().toLowerCase().email({ message: 'Introduce un correo electrónico válido' }),
});
