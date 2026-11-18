// File: backend/src/modules/purchase/purchase.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { GetPurchasesQuery } from './purchase.schema';
import { PurchaseService } from './purchase.service';

export class PurchaseController {
    constructor(private readonly purchaseService: PurchaseService) { }

    create = catchAsync(async (req: Request, res: Response) => {
        const purchase = await this.purchaseService.createPurchase(req.body);
        ApiResponse.success(res, 201, 'Compra registrada correctamente', purchase);
    });

    getById = catchAsync(async (req: Request, res: Response) => {
        const purchase = await this.purchaseService.getPurchaseById(req.params.id);
        ApiResponse.success(res, 200, 'Compra obtenida', purchase);
    });

    getAll = catchAsync(async (req: Request, res: Response) => {
        const result = await this.purchaseService.getPurchases(req.query as unknown as GetPurchasesQuery);
        ApiResponse.paginated(res, result.items, result.total, result.page, result.limit, 200, 'Compras obtenidas');
    });
}
