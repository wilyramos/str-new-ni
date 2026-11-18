// File: backend/src/modules/brand/brand.controller.ts
import { Request, Response } from 'express';
import { unlink } from 'fs/promises';
import { ApiResponse } from '../../utils/api-response';
import { AppError } from '../../utils/app-error';
import { catchAsync } from '../../utils/catch-async';
import { BrandService } from './brand.service';

export class BrandController {
    constructor(private readonly brandService: BrandService) { }

    getAll = catchAsync(async (_req: Request, res: Response) => {
        const brands = await this.brandService.getAll();
        ApiResponse.success(res, 200, 'Marcas obtenidas', brands);
    });

    getActive = catchAsync(async (_req: Request, res: Response) => {
        const brands = await this.brandService.getActive();
        ApiResponse.success(res, 200, 'Marcas activas obtenidas', brands);
    });

    getBySlug = catchAsync(async (req: Request, res: Response) => {
        const brand = await this.brandService.getBySlug(req.params.slug);
        ApiResponse.success(res, 200, 'Marca obtenida', brand);
    });

    create = catchAsync(async (req: Request, res: Response) => {
        const brand = await this.brandService.create(req.body);
        ApiResponse.success(res, 201, 'Marca creada correctamente', brand);
    });

    update = catchAsync(async (req: Request, res: Response) => {
        const brand = await this.brandService.update(req.params.id, req.body);
        ApiResponse.success(res, 200, 'Marca actualizada correctamente', brand);
    });

    uploadImage = catchAsync(async (req: Request, res: Response) => {
        const file = req.file;
        if (!file) throw new AppError('No se recibió ningún archivo', 400);

        try {
            const image = await this.brandService.uploadImage(file.path);
            ApiResponse.success(res, 200, 'Imagen subida correctamente', { image });
        } finally {
            // multer deja el archivo en la carpeta temporal del sistema.
            await unlink(file.path).catch(() => undefined);
        }
    });
}
