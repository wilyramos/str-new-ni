// src/schemas/auth.ts
// Contratos de autenticación: registro, login, recuperación y validación de token.
import { z } from 'zod';

/* ============================================================
    AUTENTICACIÓN Y USUARIOS
============================================================ */

// ---------- Registro ----------
export const RegisterSchema = z.object({
    email: z.string().email({ message: 'Email no válido' }),
    nombre: z.string().min(1, { message: 'El nombre es obligatorio' }),
    password: z.string().min(6, { message: 'La contraseña debe tener al menos 6 caracteres' }),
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
export type CheckoutRegister = z.infer<typeof CheckoutRegisterSchema>;

// ---------- Login ----------
export const LoginSchema = z.object({
    email: z.string().email({ message: 'Email no válido' }),
    password: z.string().min(6, { message: 'La contraseña debe tener al menos 6 caracteres' }),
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

export const SuccessSchemaTokenValidation = z.object({
    message: z.string(),
});

// ---------- Validación de token ----------
export const TokenSchema = z.string({ message: 'Token inválido' })
    .length(6, { message: 'Token inválido' });

// ---------- Reset password ----------
export const resetPasswordSchema = z.object({
    password: z.string().min(6, { message: 'La contraseña debe tener al menos 6 caracteres' }),
    password_confirmation: z.string(),
}).refine((data) => data.password === data.password_confirmation, {
    message: 'Las contraseñas no coinciden',
    path: ['password_confirmation'],
});

export const ForgotPasswordSchema = z.object({
    email: z.string().email({ message: 'Email no válido' }),
});
