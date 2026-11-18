// File: backend/src/modules/section/section.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { GetSectionsQuery } from './section.schema';
import { SectionService } from './section.service';

export class SectionController {
    constructor(private readonly sectionService: SectionService) { }

    getActive = catchAsync(async (_req: Request, res: Response) => {
        const sections = await this.sectionService.getActive();
        ApiResponse.success(res, 200, 'Secciones activas obtenidas', sections);
    });

    getAll = catchAsync(async (req: Request, res: Response) => {
        const result = await this.sectionService.getAll(req.query as unknown as GetSectionsQuery);
        ApiResponse.paginated(res, result.items, result.total, result.page, result.limit, 200, 'Secciones obtenidas');
    });

    getById = catchAsync(async (req: Request, res: Response) => {
        const section = await this.sectionService.getById(req.params.id);
        ApiResponse.success(res, 200, 'Sección obtenida', section);
    });

    getBySlug = catchAsync(async (req: Request, res: Response) => {
        const section = await this.sectionService.getBySlug(req.params.slug);
        ApiResponse.success(res, 200, 'Sección obtenida', section);
    });

    create = catchAsync(async (req: Request, res: Response) => {
        const section = await this.sectionService.create(req.body);
        ApiResponse.success(res, 201, 'Sección creada correctamente', section);
    });

    update = catchAsync(async (req: Request, res: Response) => {
        const section = await this.sectionService.update(req.params.id, req.body);
        ApiResponse.success(res, 200, 'Sección actualizada correctamente', section);
    });

    reorder = catchAsync(async (req: Request, res: Response) => {
        await this.sectionService.reorder(req.body.orders);
        ApiResponse.success(res, 200, 'Secciones reordenadas con éxito');
    });

    delete = catchAsync(async (req: Request, res: Response) => {
        await this.sectionService.delete(req.params.id);
        ApiResponse.success(res, 200, 'Sección eliminada correctamente', { id: req.params.id });
    });
}
