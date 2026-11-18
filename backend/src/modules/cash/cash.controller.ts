// File: backend/src/modules/cash/cash.controller.ts
import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';
import { CashService } from './cash.service';

export class CashController {
    constructor(private readonly cashService: CashService) { }

    getStatus = catchAsync(async (_req: Request, res: Response) => {
        const status = await this.cashService.getStatus();
        ApiResponse.success(res, 200, 'Estado de caja obtenido', status);
    });

    // El responsable es siempre el usuario autenticado, nunca un id enviado por el cliente.
    open = catchAsync(async (req: Request, res: Response) => {
        const shift = await this.cashService.openShift(String(req.user!._id), req.body.initialBalance);
        ApiResponse.success(res, 201, 'Caja abierta correctamente', shift);
    });

    addMovement = catchAsync(async (req: Request, res: Response) => {
        const shift = await this.cashService.addMovement(req.body);
        ApiResponse.success(res, 201, 'Movimiento registrado correctamente', shift);
    });

    close = catchAsync(async (req: Request, res: Response) => {
        const shift = await this.cashService.closeShift(String(req.user!._id), req.body);
        ApiResponse.success(res, 200, 'Caja cerrada y arqueo registrado', shift);
    });

    getSummary = catchAsync(async (req: Request, res: Response) => {
        const summary = await this.cashService.getClosingSummary(req.params.shiftId);
        ApiResponse.success(res, 200, 'Resumen de caja obtenido', summary);
    });

    getMovements = catchAsync(async (req: Request, res: Response) => {
        const movements = await this.cashService.getMovements(req.params.shiftId);
        ApiResponse.success(res, 200, 'Movimientos obtenidos', movements);
    });
}
