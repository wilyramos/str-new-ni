// File: backend/src/modules/sliderbanner/sliderbanner.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { GetBannersQuery } from './slider-banner.schema';
import { SliderBannerService } from './slider-banner.service';

export class SliderBannerController {
    constructor(private readonly bannerService: SliderBannerService) { }

    getActive = catchAsync(async (_req: Request, res: Response) => {
        const banners = await this.bannerService.getVisible();
        ApiResponse.success(res, 200, 'Banners activos obtenidos', banners);
    });

    getAll = catchAsync(async (req: Request, res: Response) => {
        const result = await this.bannerService.getAll(req.query as unknown as GetBannersQuery);
        ApiResponse.paginated(res, result.items, result.total, result.page, result.limit, 200, 'Banners obtenidos');
    });

    getById = catchAsync(async (req: Request, res: Response) => {
        const banner = await this.bannerService.getById(req.params.id);
        ApiResponse.success(res, 200, 'Banner obtenido', banner);
    });

    create = catchAsync(async (req: Request, res: Response) => {
        const banner = await this.bannerService.create(req.body);
        ApiResponse.success(res, 201, 'Banner creado correctamente', banner);
    });

    update = catchAsync(async (req: Request, res: Response) => {
        const banner = await this.bannerService.update(req.params.id, req.body);
        ApiResponse.success(res, 200, 'Banner actualizado correctamente', banner);
    });

    toggleActive = catchAsync(async (req: Request, res: Response) => {
        const banner = await this.bannerService.toggleActive(req.params.id);
        ApiResponse.success(res, 200, `Banner ${banner.isActive ? 'activado' : 'desactivado'}`, banner);
    });

    delete = catchAsync(async (req: Request, res: Response) => {
        await this.bannerService.delete(req.params.id);
        ApiResponse.success(res, 200, 'Banner eliminado correctamente');
    });

    reorder = catchAsync(async (req: Request, res: Response) => {
        await this.bannerService.reorder(req.body.items);
        ApiResponse.success(res, 200, 'Orden actualizado correctamente');
    });
}
