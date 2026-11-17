// File: backend/src/utils/catchAsync.ts

import { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

/** Envuelve un handler async: cualquier error se delega al manejador global. */
export const catchAsync = (fn: AsyncHandler): RequestHandler => {
    return (req, res, next) => {
        fn(req, res, next).catch(next);
    };
};
