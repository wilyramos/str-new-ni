// File: backend/src/modules/auth/auth.schema.ts
import { z } from 'zod';

const email = z.string().email('Correo electrónico inválido');
const newPassword = z.string().min(6, 'La contraseña debe tener al menos 6 caracteres');
const token = z.string().min(1, 'Token es requerido');

export const LoginSchema = z.object({
    body: z.object({
        email: z.string().email('Ingresa un correo válido'),
        password: z.string().min(1, 'La contraseña es requerida')
    })
});

export const RegisterSchema = z.object({
    body: z.object({
        nombre: z.string().min(1, 'Nombre es requerido'),
        email,
        password: newPassword
    })
});

export const GoogleLoginSchema = z.object({
    body: z.object({
        credential: z.string().min(1, 'Token de Google es requerido')
    })
});

export const ForgotPasswordSchema = z.object({
    body: z.object({ email })
});

export const ResetPasswordSchema = z.object({
    params: z.object({ token }),
    body: z.object({ password: newPassword })
});

export const ValidateResetTokenSchema = z.object({
    params: z.object({ token })
});

export const CreateUserSchema = z.object({
    body: z.object({
        nombre: z.string().min(1, 'Nombre es requerido'),
        apellidos: z.string().optional(),
        email,
        tipoDocumento: z.enum(['DNI', 'RUC', 'CE'], { message: 'Tipo de documento inválido' }),
        numeroDocumento: z.string().min(1, 'Número de documento es requerido'),
        telefono: z.string().optional()
    })
});

export const UpdatePasswordSchema = z.object({
    body: z.object({
        currentPassword: z.string().min(1, 'La contraseña actual es requerida'),
        newPassword: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres')
    })
});

export type LoginInput = z.infer<typeof LoginSchema>['body'];
export type RegisterInput = z.infer<typeof RegisterSchema>['body'];
export type GoogleLoginInput = z.infer<typeof GoogleLoginSchema>['body'];
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>['body'];
export type CreateUserInput = z.infer<typeof CreateUserSchema>['body'];
export type UpdatePasswordInput = z.infer<typeof UpdatePasswordSchema>['body'];
