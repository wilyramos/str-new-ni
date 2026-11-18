// File: backend/src/modules/media/media.controller.ts
// Nota: este módulo conserva sus contratos de respuesta (207 en subidas múltiples,
// firma sin envoltorio, listado con total/pages en la raíz) porque el frontend
// de la biblioteca de medios depende de ellos.

import { Request, Response } from 'express';
import formidable, { File } from 'formidable';
import { unlink } from 'fs/promises';
import { ApiResponse } from '../../utils/api-response';
import { AppError } from '../../utils/app-error';
import { catchAsync } from '../../utils/catch-async';
import { MAX_FILES_PER_REQUEST, MAX_VIDEO_SIZE_BYTES } from './media.constants';
import { MEDIA_FOLDERS, MediaFolder } from '../../models/media.model';
import { ListMediaQuery } from './media.schema';
import { MediaService } from './media.service';

const parseMultipart = (req: Request): Promise<{ fields: formidable.Fields; files: formidable.Files }> => {
    const form = formidable({ multiples: true, maxFileSize: MAX_VIDEO_SIZE_BYTES, keepExtensions: true });
    return new Promise((resolve, reject) => {
        form.parse(req, (error, fields, files) => {
            if (error) reject(new AppError('Error al procesar los archivos: ' + error.message, 400));
            else resolve({ fields, files });
        });
    });
};

const removeTempFiles = (files: File[]) => Promise.all(files.map((f) => unlink(f.filepath).catch(() => undefined)));

export class MediaController {
    constructor(private readonly mediaService: MediaService) { }

    upload = catchAsync(async (req: Request, res: Response) => {
        const { fields, files } = await parseMultipart(req);

        const received = files.files;
        if (!received) throw new AppError("No se recibieron archivos en el campo 'files'", 400);
        const fileList: File[] = Array.isArray(received) ? received : [received];

        const folder = (Array.isArray(fields.folder) ? fields.folder[0] : fields.folder) as MediaFolder;
        if (!MEDIA_FOLDERS.includes(folder)) {
            await removeTempFiles(fileList);
            throw new AppError(`Carpeta inválida. Valores permitidos: ${MEDIA_FOLDERS.join(', ')}`, 400);
        }
        if (fileList.length > MAX_FILES_PER_REQUEST) {
            await removeTempFiles(fileList);
            throw new AppError(`Máximo ${MAX_FILES_PER_REQUEST} archivos por solicitud`, 400);
        }

        const { uploaded, failed } = await this.mediaService.uploadMany(
            fileList.map((f) => ({ path: f.filepath, mimetype: f.mimetype ?? '', originalName: f.originalFilename ?? 'unknown' })),
            folder,
            req.user ? String(req.user._id) : undefined
        );

        res.status(uploaded.length === 0 ? 422 : 207).json({
            success: uploaded.length > 0,
            uploaded: uploaded.length,
            failed: failed.length,
            data: uploaded,
            errors: failed.length > 0 ? failed : undefined,
        });
    });

    signUpload = catchAsync(async (req: Request, res: Response) => {
        res.status(200).json(this.mediaService.createUploadSignature(req.body.folder));
    });

    register = catchAsync(async (req: Request, res: Response) => {
        const media = await this.mediaService.register(req.body, req.user ? String(req.user._id) : undefined);
        ApiResponse.success(res, 201, 'Archivo registrado correctamente', media);
    });

    list = catchAsync(async (req: Request, res: Response) => {
        const result = await this.mediaService.list(req.query as unknown as ListMediaQuery);
        res.status(200).json({ success: true, ...result });
    });

    getOne = catchAsync(async (req: Request, res: Response) => {
        const media = await this.mediaService.getById(req.params.id);
        ApiResponse.success(res, 200, 'Recurso obtenido', media);
    });

    delete = catchAsync(async (req: Request, res: Response) => {
        await this.mediaService.delete(req.params.id);
        ApiResponse.success(res, 200, 'Recurso eliminado correctamente');
    });
}
