// File: backend/src/modules/line/line.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { GetLinesQuery } from './line.schema';
import { LineService } from './line.service';

export class LineController {
    constructor(private readonly lineService: LineService) { }

    getAll = catchAsync(async (req: Request, res: Response) => {
        const lines = await this.lineService.getAll(req.query as unknown as GetLinesQuery);
        ApiResponse.success(res, 200, 'Líneas obtenidas', lines);
    });

    getBySlug = catchAsync(async (req: Request, res: Response) => {
        const line = await this.lineService.getBySlug(req.params.slug);
        ApiResponse.success(res, 200, 'Línea obtenida', line);
    });

    getByBrand = catchAsync(async (req: Request, res: Response) => {
        const lines = await this.lineService.getByBrand(req.params.brandId);
        ApiResponse.success(res, 200, 'Líneas de la marca obtenidas', lines);
    });

    create = catchAsync(async (req: Request, res: Response) => {
        const line = await this.lineService.create(req.body);
        ApiResponse.success(res, 201, 'Línea creada correctamente', line);
    });

    update = catchAsync(async (req: Request, res: Response) => {
        const line = await this.lineService.update(req.params.id, req.body);
        ApiResponse.success(res, 200, 'Línea actualizada correctamente', line);
    });

    delete = catchAsync(async (req: Request, res: Response) => {
        await this.lineService.delete(req.params.id);
        ApiResponse.success(res, 200, 'Línea eliminada correctamente', null);
    });
}
