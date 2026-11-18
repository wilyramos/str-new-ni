// File: backend/src/modules/icon/icon.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { IconService } from './icon.service';

export class IconController {
    constructor(private readonly iconService: IconService) { }

    list = catchAsync(async (req: Request, res: Response) => {
        const includeInactive = (req.query as unknown as { includeInactive: boolean }).includeInactive;
        const icons = await this.iconService.list(includeInactive);
        ApiResponse.success(res, 200, 'Listado de íconos obtenido exitosamente', icons);
    });

    getOne = catchAsync(async (req: Request, res: Response) => {
        const icon = await this.iconService.getById(req.params.id);
        ApiResponse.success(res, 200, 'Ícono obtenido exitosamente', icon);
    });

    create = catchAsync(async (req: Request, res: Response) => {
        const icon = await this.iconService.create(req.body);
        ApiResponse.success(res, 201, 'Ícono creado exitosamente en el catálogo', icon);
    });

    update = catchAsync(async (req: Request, res: Response) => {
        const icon = await this.iconService.update(req.params.id, req.body);
        ApiResponse.success(res, 200, 'Ícono actualizado correctamente', icon);
    });

    delete = catchAsync(async (req: Request, res: Response) => {
        await this.iconService.delete(req.params.id);
        ApiResponse.success(res, 200, 'Ícono eliminado correctamente del catálogo');
    });
}
