// File: backend/src/modules/attribute/attribute.controller.ts
import { Request, Response } from 'express';
import { AttributeService } from './attribute.service';
import { AttributeRepository } from './repositories/attribute.repository';
import { ApiResponse } from '../../utils/api-response';
import { catchAsync } from '../../utils/catch-async';

const attributeService = new AttributeService(new AttributeRepository());

export const attributeController = {
    list: catchAsync(async (_req: Request, res: Response) => {
        const attributes = await attributeService.listAttributes({ deletedAt: null });
        ApiResponse.success(res, 200, 'Atributos obtenidos', attributes);
    }),

    getById: catchAsync(async (req: Request, res: Response) => {
        const attribute = await attributeService.getAttributeById(req.params.id);
        ApiResponse.success(res, 200, 'Atributo obtenido', attribute);
    }),

    create: catchAsync(async (req: Request, res: Response) => {
        const attribute = await attributeService.createAttribute(req.body);
        ApiResponse.success(res, 201, 'Atributo creado exitosamente', attribute);
    }),

    update: catchAsync(async (req: Request, res: Response) => {
        const attribute = await attributeService.updateAttribute(req.params.id, req.body);
        ApiResponse.success(res, 200, 'Atributo actualizado correctamente', attribute);
    }),

    delete: catchAsync(async (req: Request, res: Response) => {
        await attributeService.deleteAttribute(req.params.id);
        ApiResponse.success(res, 200, 'Atributo eliminado correctamente');
    }),
};
