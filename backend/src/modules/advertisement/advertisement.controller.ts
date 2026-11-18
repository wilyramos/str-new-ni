// File: backend/src/modules/advertisement/advertisement.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { GetAdsQuery } from './advertisement.schema';
import { AdvertisementService } from './advertisement.service';

export class AdvertisementController {
    constructor(private readonly adService: AdvertisementService) { }

    getActive = catchAsync(async (_req: Request, res: Response) => {
        const ads = await this.adService.getActive();
        ApiResponse.success(res, 200, 'Avisos activos obtenidos', ads);
    });

    getAll = catchAsync(async (req: Request, res: Response) => {
        const result = await this.adService.getAll(req.query as unknown as GetAdsQuery);
        ApiResponse.paginated(res, result.items, result.total, result.page, result.limit, 200, 'Avisos obtenidos');
    });

    getById = catchAsync(async (req: Request, res: Response) => {
        const ad = await this.adService.getById(req.params.id);
        ApiResponse.success(res, 200, 'Aviso obtenido', ad);
    });

    create = catchAsync(async (req: Request, res: Response) => {
        const ad = await this.adService.create(req.body);
        ApiResponse.success(res, 201, 'Aviso creado correctamente', ad);
    });

    update = catchAsync(async (req: Request, res: Response) => {
        const ad = await this.adService.update(req.params.id, req.body);
        ApiResponse.success(res, 200, 'Aviso actualizado correctamente', ad);
    });

    delete = catchAsync(async (req: Request, res: Response) => {
        const ad = await this.adService.delete(req.params.id);
        ApiResponse.success(res, 200, 'Anuncio eliminado correctamente.', { id: ad._id });
    });
}
