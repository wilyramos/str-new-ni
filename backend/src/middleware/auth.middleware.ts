// File: backend/src/middleware/auth.middleware.ts
// Único punto de autenticación/autorización del backend.

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/user.model';
import { AppError } from '../utils/app-error';
import { env } from '../config/env';

declare global {
    namespace Express {
        interface Request {
            user?: IUser;
        }
    }
}

export type Role = 'administrador' | 'vendedor' | 'cliente';

const extractToken = (authHeader: string | undefined): string | null => {
    if (!authHeader?.startsWith('Bearer ')) return null;
    const token = authHeader.split(' ')[1];
    return token?.trim() || null;
};

/**
 * Verifica el JWT del header Authorization y adjunta el usuario en req.user.
 * Los fallos se delegan al manejador global de errores (AppError 401).
 */
export const authenticate = async (
    req: Request,
    _res: Response,
    next: NextFunction
): Promise<void> => {
    const token = extractToken(req.headers.authorization);
    if (!token) return next(new AppError('No autorizado', 401));

    let decoded: string | jwt.JwtPayload;
    try {
        decoded = jwt.verify(token, env.JWT_SECRET);
    } catch (error) {
        const message = error instanceof jwt.TokenExpiredError ? 'Token expirado' : 'Token inválido';
        return next(new AppError(message, 401));
    }

    if (typeof decoded !== 'object' || !decoded.id) {
        return next(new AppError('Token inválido', 401));
    }

    try {
        const user = await User.findById(decoded.id).select('-password');
        if (!user) return next(new AppError('Usuario no encontrado', 401));

        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
};

/**
 * Autenticación opcional: sin header Bearer continúa como invitado;
 * con header, el token debe ser válido (si no, 401).
 */
export const optionalAuthenticate = (req: Request, res: Response, next: NextFunction): void => {
    if (!req.headers.authorization?.startsWith('Bearer ')) return next();
    void authenticate(req, res, next);
};

/**
 * Factory de autorización por rol. Debe ir después de `authenticate`.
 *
 * @example
 * router.get('/panel', authenticate, authorizeRoles('administrador', 'vendedor'), handler)
 */
export const authorizeRoles = (...roles: Role[]) =>
    (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) return next(new AppError('No autorizado', 401));
        if (!roles.includes(req.user.rol as Role)) {
            return next(new AppError('Acceso denegado', 403));
        }
        next();
    };

export const isAdmin = authorizeRoles('administrador');
export const isVendedor = authorizeRoles('vendedor');
export const isAdminOrVendedor = authorizeRoles('administrador', 'vendedor');
export const isAnyRole = authorizeRoles('administrador', 'vendedor', 'cliente');

// Shorthand: authenticate + rol, para router.use() o rutas individuales.
export const authorizeAdmin = [authenticate, isAdmin];
export const authorizeVendedor = [authenticate, isVendedor];
export const authorizeAdminOrVendedor = [authenticate, isAdminOrVendedor];
