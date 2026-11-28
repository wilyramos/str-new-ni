// File: backend/src/modules/store-settings/store-settings.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { StoreSettingsService } from './store-settings.service';

export class StoreSettingsController {
    constructor(private readonly service: StoreSettingsService) { }

    get = catchAsync(async (_req: Request, res: Response) => {
        const settings = await this.service.get();
        ApiResponse.success(res, 200, 'Configuración de la tienda obtenida', settings);
    });

    update = catchAsync(async (req: Request, res: Response) => {
        const settings = await this.service.update(req.body);
        ApiResponse.success(res, 200, 'Configuración de la tienda actualizada', settings);
    });
}
