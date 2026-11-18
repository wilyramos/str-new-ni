// File: backend/src/modules/inventory/inventory.controller.ts

import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { GetInventoryLogsQuery, GetInventoryQuery } from './inventory.schema';
import { InventoryService } from './inventory.service';

export class InventoryController {
    constructor(private readonly inventoryService: InventoryService) { }

    getInventory = catchAsync(async (req: Request, res: Response) => {
        const result = await this.inventoryService.getInventory(req.query as unknown as GetInventoryQuery);

        ApiResponse.paginated(
            res,
            result.items,
            result.total,
            result.page,
            result.limit,
            200,
            'Inventario obtenido exitosamente'
        );
    });

    adjustStock = catchAsync(async (req: Request, res: Response) => {
        // El responsable del ajuste es siempre el usuario autenticado.
        const actionBy = req.user!.email || req.user!.nombre;
        const data = await this.inventoryService.adjustStock(req.body, actionBy);

        ApiResponse.success(res, 200, 'Stock de inventario actualizado correctamente', data);
    });

    getInventoryLogs = catchAsync(async (req: Request, res: Response) => {
        const { productId, limit } = req.query as unknown as GetInventoryLogsQuery;
        const logs = await this.inventoryService.getInventoryLogs(productId, limit);

        ApiResponse.success(res, 200, 'Historial de auditoría de inventario obtenido', logs);
    });
}
