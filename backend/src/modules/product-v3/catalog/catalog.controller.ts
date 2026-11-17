// backend/src/modules/product-v3/catalog/catalog.controller.ts
import { Request, Response, NextFunction } from 'express';
import { CatalogService } from './catalog.service';

export class CatalogController {
    constructor(private readonly catalogService: CatalogService) {}

    // Respuesta plana (sin envelope), igual que el legacy que reemplaza.
    getMainPage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const data = await this.catalogService.getMainPage(req.query as Record<string, string | string[] | undefined>);
            res.status(200).json(data);
        } catch (error) {
            next(error);
        }
    };

    getCatalogBySlugs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const data = await this.catalogService.getCatalogBySlugs(req.query as Record<string, string | string[] | undefined>);
            res.status(200).json(data);
        } catch (error) {
            next(error);
        }
    };

    getCatalogByCollectionSlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const data = await this.catalogService.getCatalogByCollectionSlug(
                req.params.slug,
                req.query as Record<string, string | string[] | undefined>
            );
            res.status(200).json(data);
        } catch (error) {
            next(error);
        }
    };

    getOffers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const data = await this.catalogService.getOffers(req.query as Record<string, string | string[] | undefined>);
            res.status(200).json(data);
        } catch (error) {
            next(error);
        }
    };

    getNewArrivals = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const data = await this.catalogService.getNewArrivals(req.query as Record<string, string | string[] | undefined>);
            res.status(200).json(data);
        } catch (error) {
            next(error);
        }
    };
}
