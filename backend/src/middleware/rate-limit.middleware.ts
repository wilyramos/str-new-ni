// File: backend/src/middleware/rateLimit.middleware.ts
// Límites contra fuerza bruta en endpoints de autenticación.

import { Request } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { AppError } from '../utils/app-error';

const MINUTE = 60 * 1000;

// El frontend (Next.js) llama al API desde su servidor, así que muchos usuarios
// comparten IP. Por eso la clave combina IP + email: se limita cada cuenta
// atacada sin bloquear al resto de usuarios.
const ipAndEmailKey = (req: Request): string => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    return `${ipKeyGenerator(req.ip ?? '')}:${email}`;
};

/** Login: 10 intentos fallidos por cuenta cada 15 minutos. */
export const loginRateLimiter = rateLimit({
    windowMs: 15 * MINUTE,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: ipAndEmailKey,
    handler: (_req, _res, next) =>
        next(new AppError('Demasiados intentos de inicio de sesión. Inténtalo de nuevo en 15 minutos.', 429)),
});

/** Recuperación de contraseña: 5 solicitudes por cuenta cada hora. */
export const passwordResetRateLimiter = rateLimit({
    windowMs: 60 * MINUTE,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: ipAndEmailKey,
    handler: (_req, _res, next) =>
        next(new AppError('Demasiadas solicitudes de recuperación. Inténtalo de nuevo más tarde.', 429)),
});
