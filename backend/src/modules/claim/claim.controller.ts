// File: backend/src/modules/claim/claim.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { GetClaimsQuery } from './claim.schema';
import { ClaimService } from './claim.service';

export class ClaimController {
    constructor(private readonly claimService: ClaimService) { }

    create = catchAsync(async (req: Request, res: Response) => {
        const claim = await this.claimService.create(req.body);
        ApiResponse.success(res, 201, 'Reclamo registrado correctamente', claim);
    });

    track = catchAsync(async (req: Request, res: Response) => {
        const { correlativo, numeroDocumento } = req.query as { correlativo: string; numeroDocumento: string };
        const claim = await this.claimService.getPublicStatus(correlativo, numeroDocumento);
        ApiResponse.success(res, 200, 'Estado del reclamo obtenido', claim);
    });

    getAll = catchAsync(async (req: Request, res: Response) => {
        const result = await this.claimService.getAll(req.query as unknown as GetClaimsQuery);
        ApiResponse.paginated(res, result.items, result.total, result.page, result.limit, 200, 'Reclamos obtenidos');
    });

    getById = catchAsync(async (req: Request, res: Response) => {
        const claim = await this.claimService.getById(req.params.id);
        ApiResponse.success(res, 200, 'Reclamo obtenido', claim);
    });

    resolve = catchAsync(async (req: Request, res: Response) => {
        const claim = await this.claimService.resolve(req.params.id, req.body);
        ApiResponse.success(res, 200, 'Reclamo actualizado correctamente', claim);
    });
}
