// File: backend/src/modules/brand/repositories/brand.repository.interface.ts
import { IBrand } from '../../../models/brand.model';

export interface BrandData {
    nombre: string;
    slug: string;
    descripcion?: string;
    logo?: string;
}

// Todos los métodos devuelven objetos planos.
export interface IBrandRepository {
    findAll(): Promise<IBrand[]>;
    findActive(): Promise<IBrand[]>;
    findById(id: string): Promise<IBrand | null>;
    findBySlug(slug: string): Promise<IBrand | null>;
    /** Otra marca (distinta de `excludeId`) con el mismo slug o el mismo nombre (sin distinguir mayúsculas). */
    findConflicting(nombre: string, slug: string, excludeId?: string): Promise<IBrand | null>;
    create(data: BrandData): Promise<IBrand>;
    update(id: string, data: Partial<BrandData>): Promise<IBrand | null>;
}

export interface UploadedImage {
    url: string;
}

/** Almacenamiento de imágenes (Cloudinary en producción). */
export interface IImageStorage {
    upload(filePath: string, folder: string): Promise<UploadedImage>;
}
