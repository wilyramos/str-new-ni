// File: backend/src/middleware/validate.middleware.ts
// Único punto de validación de entrada del backend.

import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { ZodType, ZodError } from 'zod';
import { AppError } from '../utils/app-error';

/**
 * Valida body, query y params contra un schema de Zod (estándar para módulos nuevos).
 * El schema debe tener la forma z.object({ body?, query?, params? }).
 */
export const validateRequest = (schema: ZodType<any, any, any>) => {
    return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
        try {
            const validatedData = await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
            });

            // Solo se reemplaza lo que el schema declara; el resto queda intacto.
            if (validatedData.body !== undefined) req.body = validatedData.body;

            // Express define 'query' y 'params' con getters: la asignación directa lanza TypeError.
            for (const key of ['query', 'params'] as const) {
                if (validatedData[key] !== undefined) {
                    Object.defineProperty(req, key, {
                        value: validatedData[key],
                        writable: true,
                        configurable: true,
                    });
                }
            }

            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const first = error.issues[0];
                const field = first?.path.join('.');
                const fieldPrefix = field ? `[${field}] ` : '';
                next(new AppError(`Validación fallida: ${fieldPrefix}${first?.message || 'Error de validación'}`, 400));
                return;
            }
            next(error);
        }
    };
};

/**
 * Cierra una cadena de express-validator (rutas legacy): responde 400 con el primer error.
 * Las rutas nuevas deben usar validateRequest con Zod.
 */
export const handleInputErrors = (req: Request, _res: Response, next: NextFunction): void => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        next(new AppError(errors.array()[0].msg || 'Error de validación', 400));
        return;
    }
    next();
};
