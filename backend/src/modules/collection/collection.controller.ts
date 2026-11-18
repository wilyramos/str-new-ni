// File: backend/src/modules/collection/collection.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { GetCollectionsQuery, PaginationQuery } from './collection.schema';
import { CollectionService } from './collection.service';

export class CollectionController {
    constructor(private readonly collectionService: CollectionService) { }

    // ── Administración ───────────────────────────────────────────────────

    getAll = catchAsync(async (req: Request, res: Response) => {
        const collections = await this.collectionService.getAll(req.query as unknown as GetCollectionsQuery);
        ApiResponse.success(res, 200, 'Colecciones obtenidas', collections);
    });

    getById = catchAsync(async (req: Request, res: Response) => {
        const collection = await this.collectionService.getById(req.params.id);
        ApiResponse.success(res, 200, 'Colección obtenida', collection);
    });

    create = catchAsync(async (req: Request, res: Response) => {
        const collection = await this.collectionService.create(req.body);
        ApiResponse.success(res, 201, 'Colección creada correctamente', collection);
    });

    update = catchAsync(async (req: Request, res: Response) => {
        const collection = await this.collectionService.update(req.params.id, req.body);
        ApiResponse.success(res, 200, 'Colección actualizada correctamente', collection);
    });

    delete = catchAsync(async (req: Request, res: Response) => {
        const collection = await this.collectionService.delete(req.params.id);
        ApiResponse.success(res, 200, 'Colección eliminada correctamente', collection);
    });

    reorder = catchAsync(async (req: Request, res: Response) => {
        await this.collectionService.reorder(req.body.orderedIds);
        ApiResponse.success(res, 200, 'Orden general actualizado correctamente');
    });

    reorderHomepage = catchAsync(async (req: Request, res: Response) => {
        await this.collectionService.reorderHomepage(req.body.orderedIds);
        ApiResponse.success(res, 200, 'Orden del inicio actualizado correctamente');
    });

    getProducts = catchAsync(async (req: Request, res: Response) => {
        const result = await this.collectionService.getProducts(req.params.id, req.query as unknown as PaginationQuery);
        ApiResponse.success(res, 200, 'Productos de la colección obtenidos', result);
    });

    addProducts = catchAsync(async (req: Request, res: Response) => {
        await this.collectionService.addProducts(req.params.id, req.body.productIds);
        ApiResponse.success(res, 200, 'Productos vinculados correctamente');
    });

    removeProduct = catchAsync(async (req: Request, res: Response) => {
        await this.collectionService.removeProduct(req.params.id, req.params.productId);
        ApiResponse.success(res, 200, 'Producto desvinculado correctamente');
    });

    // ── Tienda ───────────────────────────────────────────────────────────

    getPublicBySlug = catchAsync(async (req: Request, res: Response) => {
        const result = await this.collectionService.getPublicBySlug(req.params.slug, req.query as unknown as PaginationQuery);
        ApiResponse.success(res, 200, 'Colección obtenida', result);
    });

    getActive = catchAsync(async (_req: Request, res: Response) => {
        ApiResponse.success(res, 200, 'Colecciones activas obtenidas', await this.collectionService.getActive());
    });

    getActivePromotions = catchAsync(async (_req: Request, res: Response) => {
        ApiResponse.success(res, 200, 'Promociones vigentes obtenidas', await this.collectionService.getActivePromotions());
    });

    getHomepageSections = catchAsync(async (_req: Request, res: Response) => {
        ApiResponse.success(res, 200, 'Secciones del inicio obtenidas', await this.collectionService.getHomepageSections());
    });
}
