// File: backend/src/modules/page/page.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { GetPagesQuery } from './page.schema';
import { PageService } from './page.service';

export class PageController {
    constructor(private readonly pageService: PageService) { }

    getBySlug = catchAsync(async (req: Request, res: Response) => {
        const page = await this.pageService.getBySlug(req.params.slug);
        ApiResponse.success(res, 200, 'Página obtenida', page);
    });

    getAll = catchAsync(async (req: Request, res: Response) => {
        const result = await this.pageService.getAll(req.query as unknown as GetPagesQuery);
        ApiResponse.paginated(res, result.items, result.total, result.page, result.limit, 200, 'Páginas obtenidas');
    });

    getById = catchAsync(async (req: Request, res: Response) => {
        const page = await this.pageService.getById(req.params.id);
        ApiResponse.success(res, 200, 'Página obtenida', page);
    });

    create = catchAsync(async (req: Request, res: Response) => {
        const page = await this.pageService.create(req.body);
        ApiResponse.success(res, 201, 'Página creada correctamente', page);
    });

    update = catchAsync(async (req: Request, res: Response) => {
        const page = await this.pageService.update(req.params.id, req.body);
        ApiResponse.success(res, 200, 'Página actualizada correctamente', page);
    });

    delete = catchAsync(async (req: Request, res: Response) => {
        const page = await this.pageService.delete(req.params.id);
        ApiResponse.success(res, 200, 'Página eliminada correctamente', { id: page._id });
    });
}
