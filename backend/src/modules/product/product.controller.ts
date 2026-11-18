// backend/src/modules/product-v3/product.controller.ts
import { Request, Response, NextFunction } from 'express';
import { ProductService } from './product.service';
import { ApiResponse } from '../../utils/api-response';

const qs = (req: Request, key: string): string | undefined => {
    const value = req.query[key];
    return typeof value === 'string' ? value : undefined;
};

export class ProductController {
    constructor(private readonly productService: ProductService) { }

    searchAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            console.log('[ProductController.searchAdmin] Query params recibidos:', req.query);

            const term = req.query.q as string;
            const limit = req.query.limit as string;

            console.log('[ProductController.searchAdmin] Parsing:', { term, limit });

            const results = await this.productService.searchAdmin(term, limit);

            console.log(`[ProductController.searchAdmin] Resultados obtenidos: ${results.length}`);

            res.status(200).json({
                success: true,
                data: results
            });
        } catch (error) {
            console.error('[ProductController.searchAdmin] Error capturado:', error);
            next(error);
        }
    };
    getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const product = await this.productService.getById(req.params.id);

            res.status(200).json({
                success: true,
                data: product
            });
        } catch (error) {
            next(error);
        }
    };

    // Lecturas de catálogo: respuesta plana (sin envelope), igual que el legacy que reemplazan.
    getNew = this.plain((req) => this.productService.getNewProducts(qs(req, 'page'), qs(req, 'limit')));
    getDestacados = this.plain((req) => this.productService.getDestacados(qs(req, 'page'), qs(req, 'limit')));
    getFrontPage = this.plain((req) => this.productService.getFrontPage(qs(req, 'page'), qs(req, 'limit')));
    getByBrandSlug = this.plain((req) =>
        this.productService.getByBrandSlug(req.params.brandSlug, qs(req, 'page'), qs(req, 'limit'))
    );
    getBySlug = this.plain((req) => this.productService.getBySlug(req.params.slug));
    getAllSlugs = this.plain(() => this.productService.getAllSlugs());
    getRelated = this.plain((req) => this.productService.getRelated(req.params.slug));
    // Personal (POS, escáner, lote, búsqueda): respuesta con envelope v3
    getPos = this.enveloped((req) => this.productService.getPosProducts(qs(req, 'q')));
    getByBarcode = this.enveloped((req) => this.productService.getByBarcode(req.params.code));
    getBatch = this.enveloped((req) => this.productService.getManyByIds(req.body?.ids));
    searchStaff = this.enveloped((req) => this.productService.searchForStaff(qs(req, 'q')));
    adminGetById = this.plain((req) => this.productService.getAdminById(req.params.id));
    remove = this.plain((req) => this.productService.remove(req.params.id));
    setStatus = this.plain((req) => this.productService.setStatus(req.params.id, String(req.body.isActive) === 'true'));
    searchList = this.plain((req) => this.productService.searchList(qs(req, 'q')));
    searchProducts = this.plain((req) =>
        this.productService.searchProducts(qs(req, 'query'), qs(req, 'page'), qs(req, 'limit'))
    );
    searchIndex = this.plain((req) => this.productService.searchIndex(qs(req, 'query')));
    getByFilter = this.plain((req) =>
        this.productService.getByFilter(req.query as Record<string, string | string[] | undefined>)
    );

    private enveloped(handler: (req: Request) => Promise<unknown>) {
        return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
            try {
                ApiResponse.success(res, 200, 'OK', await handler(req));
            } catch (error) {
                next(error);
            }
        };
    }

    private plain(handler: (req: Request) => Promise<unknown>) {
        return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
            try {
                res.status(200).json(await handler(req));
            } catch (error) {
                next(error);
            }
        };
    }
}