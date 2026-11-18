// File: backend/src/modules/media/repositories/media.repository.interface.ts
import { IMedia, MediaFolder, ResourceType } from '../../../models/media.model';

/** Datos de un archivo ya almacenado en Cloudinary. */
export interface StoredFile {
    publicId: string;
    secureUrl: string;
    format: string;
    bytes: number;
    width?: number;
    height?: number;
    duration?: number;
    resourceType: ResourceType;
}

export type NewMedia = StoredFile & { folder: MediaFolder; uploadedBy?: string };

// Todos los métodos devuelven objetos planos.
export interface IMediaRepository {
    create(data: NewMedia): Promise<IMedia>;
    findById(id: string): Promise<IMedia | null>;
    findByFolder(folder: MediaFolder, page: number, limit: number): Promise<{ items: IMedia[]; total: number }>;
    deleteById(id: string): Promise<void>;
}

export interface UploadSignature {
    signature: string;
    timestamp: number;
    publicId: string;
    apiKey: string;
    cloudName: string;
}

/** Almacenamiento externo de archivos (Cloudinary). */
export interface IMediaStorage {
    /** Convierte la imagen a WebP y la sube. */
    uploadImage(filePath: string, folder: MediaFolder): Promise<StoredFile>;
    uploadVideo(filePath: string, folder: MediaFolder): Promise<StoredFile>;
    destroy(publicId: string, resourceType: ResourceType): Promise<void>;
    /** Firma una subida directa desde el navegador para el public_id indicado. */
    signUpload(publicId: string): UploadSignature;
    /** La URL pertenece a nuestra cuenta de Cloudinary. */
    ownsUrl(url: string): boolean;
}
