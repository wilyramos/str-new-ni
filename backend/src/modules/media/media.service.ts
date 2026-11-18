// File: backend/src/modules/media/media.service.ts
// Subida, registro y eliminación de archivos de la biblioteca de medios.

import { randomUUID } from 'crypto';
import { stat, unlink } from 'fs/promises';
import { AppError } from '../../utils/app-error';
import {
    ALLOWED_IMAGE_MIMETYPES,
    ALLOWED_VIDEO_MIMETYPES,
    MAX_IMAGE_SIZE_BYTES,
    MAX_VIDEO_SIZE_BYTES,
} from './media.constants';
import { IMedia, MediaFolder } from '../../models/media.model';
import { ListMediaQuery, RegisterMediaDto } from './media.schema';
import { IMediaRepository, IMediaStorage, StoredFile } from './repositories/media.repository.interface';

/** Archivo temporal recibido en una subida multipart. */
export interface IncomingFile {
    path: string;
    mimetype: string;
    originalName: string;
}

export interface UploadFailure {
    index: number;
    filename: string;
    reason: string;
}

const toMb = (bytes: number) => bytes / 1024 / 1024;

export class MediaService {
    constructor(
        private readonly mediaRepository: IMediaRepository,
        private readonly storage: IMediaStorage
    ) { }

    /**
     * Sube varios archivos. Cada uno se procesa por separado: los que fallan no
     * impiden que el resto se guarde. Los temporales siempre se eliminan.
     */
    async uploadMany(files: IncomingFile[], folder: MediaFolder, uploadedBy?: string) {
        const results = await Promise.allSettled(files.map((file) => this.uploadOne(file, folder, uploadedBy)));

        const uploaded: IMedia[] = [];
        const failed: UploadFailure[] = [];
        results.forEach((result, index) => {
            if (result.status === 'fulfilled') uploaded.push(result.value);
            else failed.push({ index, filename: files[index].originalName, reason: result.reason?.message || 'Error desconocido' });
        });

        return { uploaded, failed };
    }

    /** Firma para que el navegador suba directo a Cloudinary (archivos grandes). */
    createUploadSignature(folder: MediaFolder) {
        return this.storage.signUpload(`${folder}/${randomUUID()}`);
    }

    /** Registra un archivo que el navegador ya subió a Cloudinary con nuestra firma. */
    async register(data: RegisterMediaDto, uploadedBy?: string) {
        if (!this.storage.ownsUrl(data.secureUrl)) {
            throw new AppError('La URL no pertenece a la cuenta de Cloudinary de la tienda', 400);
        }
        return await this.mediaRepository.create({ ...data, uploadedBy });
    }

    async list({ folder, page, limit }: ListMediaQuery) {
        const { items, total } = await this.mediaRepository.findByFolder(folder, page, limit);
        return { data: items, total, pages: Math.ceil(total / limit) };
    }

    async getById(id: string) {
        const media = await this.mediaRepository.findById(id);
        if (!media) throw new AppError('Recurso no encontrado', 404);
        return media;
    }

    /** Elimina el archivo de Cloudinary y luego su registro. */
    async delete(id: string) {
        const media = await this.getById(id);
        await this.storage.destroy(media.publicId, media.resourceType);
        await this.mediaRepository.deleteById(id);
    }

    private async uploadOne(file: IncomingFile, folder: MediaFolder, uploadedBy?: string): Promise<IMedia> {
        let stored: StoredFile | null = null;
        try {
            const isImage = ALLOWED_IMAGE_MIMETYPES.has(file.mimetype);
            const isVideo = ALLOWED_VIDEO_MIMETYPES.has(file.mimetype);
            if (!isImage && !isVideo) {
                throw new AppError(`Tipo de archivo no soportado: ${file.mimetype || 'desconocido'}`, 415);
            }

            const maxBytes = isImage ? MAX_IMAGE_SIZE_BYTES : MAX_VIDEO_SIZE_BYTES;
            const { size } = await stat(file.path);
            if (size > maxBytes) {
                throw new AppError(`${isImage ? 'Imagen' : 'Video'} supera el límite de ${toMb(maxBytes)} MB`, 400);
            }

            stored = isImage
                ? await this.storage.uploadImage(file.path, folder)
                : await this.storage.uploadVideo(file.path, folder);

            return await this.mediaRepository.create({ ...stored, folder, uploadedBy });
        } catch (error) {
            // Si el registro falla después de subir, se borra el archivo para no dejar huérfanos.
            if (stored) await this.storage.destroy(stored.publicId, stored.resourceType).catch(() => undefined);
            throw error;
        } finally {
            await unlink(file.path).catch(() => undefined);
        }
    }
}
