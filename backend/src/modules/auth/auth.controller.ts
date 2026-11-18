// File: backend/src/modules/auth/auth.controller.ts
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { AuthRepository } from './repositories/auth.repository';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { AppError } from '../../utils/app-error';

const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);

export const authController = {
    login: catchAsync(async (req: Request, res: Response) => {
        const result = await authService.login(req.body);
        ApiResponse.success(res, 200, 'Inicio de sesión exitoso', result);
    }),

    register: catchAsync(async (req: Request, res: Response) => {
        const result = await authService.register(req.body);
        ApiResponse.success(res, 201, 'Usuario registrado exitosamente', result);
    }),

    loginWithGoogle: catchAsync(async (req: Request, res: Response) => {
        const result = await authService.loginWithGoogle(req.body);
        ApiResponse.success(res, 200, 'Inicio de sesión con Google exitoso', result);
    }),

    forgotPassword: catchAsync(async (req: Request, res: Response) => {
        await authService.forgotPassword(req.body);
        ApiResponse.success(res, 200, 'Email de restablecimiento de contraseña enviado');
    }),

    resetPassword: catchAsync(async (req: Request, res: Response) => {
        await authService.resetPassword(req.params.token, req.body.password);
        ApiResponse.success(res, 200, 'Contraseña actualizada exitosamente');
    }),

    validateResetToken: catchAsync(async (req: Request, res: Response) => {
        await authService.validateResetToken(req.params.token);
        ApiResponse.success(res, 200, 'Token válido');
    }),

    createUser: catchAsync(async (req: Request, res: Response) => {
        const { created, userId } = await authService.createUserIfNotExists(req.body);
        if (created) {
            ApiResponse.success(res, 201, 'Usuario nuevo creado exitosamente', { userId });
            return;
        }
        ApiResponse.success(res, 200, 'El usuario ya existe', { userId });
    }),

    updatePassword: catchAsync(async (req: Request, res: Response) => {
        const userId = req.user?.id || (req.user as any)?._id;

        if (!userId) {
            throw new AppError('No autorizado', 401);
        }

        await authService.updatePassword(userId.toString(), req.body);
        ApiResponse.success(res, 200, 'Contraseña actualizada correctamente');
    })
};
