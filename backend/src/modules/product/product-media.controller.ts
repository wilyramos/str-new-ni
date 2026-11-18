// backend/src/modules/product-v3/product-media.controller.ts
import { Request, Response, NextFunction } from 'express';
import formidable from 'formidable';
import { AppError } from '../../utils/app-error';
import { ProductMediaService, UploadedFile } from './product-media.service';

// Lee el campo "images" del multipart. Errores con el mismo mensaje que el legacy.
const readImages = (req: Request): Promise<UploadedFile[]> =>
    new Promise((resolve, reject) => {
        formidable({ multiples: true }).parse(req, (error, _fields, files) => {
            if (error) return reject(new AppError('Error al procesar los archivos', 400));
            if (!files.images) return reject(new AppError('No se han recibido imágenes', 400));
            const images = Array.isArray(files.images) ? files.images : [files.images];
            resolve(images as UploadedFile[]);
        });
    });

export class ProductMediaController {
    constructor(private readonly service: ProductMediaService) {}

    uploadToProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const files = await readImages(req);
            res.status(200).json(await this.service.uploadToProduct(req.params.id, files));
        } catch (error) {
            next(error);
        }
    };

    uploadWebp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const files = await readImages(req);
            res.status(200).json(await this.service.uploadWebp(files));
        } catch (error) {
            next(error);
        }
    };
}
