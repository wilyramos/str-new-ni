// backend/src/modules/product-v3/product-admin.controller.ts
import { Request, Response, NextFunction } from 'express';
import { ProductAdminService } from './product-admin.service';

const queryOf = (req: Request): Record<string, string | undefined> => {
    const out: Record<string, string | undefined> = {};
    for (const [key, value] of Object.entries(req.query)) {
        if (typeof value === 'string') out[key] = value;
    }
    return out;
};

export class ProductAdminController {
    constructor(private readonly service: ProductAdminService) {}

    // Respuestas planas (sin envelope), igual que el legacy que reemplazan.
    list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            res.status(200).json(await this.service.list(queryOf(req)));
        } catch (error) {
            next(error);
        }
    };

    create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            res.status(201).json(await this.service.create(req.body));
        } catch (error) {
            next(error);
        }
    };

    update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            res.status(200).json(await this.service.update(req.params.id, req.body));
        } catch (error) {
            next(error);
        }
    };
}
