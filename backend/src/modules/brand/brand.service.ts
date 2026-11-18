// File: backend/src/modules/brand/brand.service.ts
import { AppError } from '../../utils/app-error';
import { BrandInputDto } from './brand.schema';
import { IBrandRepository, IImageStorage } from './repositories/brand.repository.interface';

export const BRAND_IMAGE_FOLDER = 'brands';

/**
 * Slug a partir del nombre. Se mantiene el mismo algoritmo que ya generó los slugs
 * existentes para no cambiar las URLs públicas de las marcas al editarlas.
 */
export const toBrandSlug = (nombre: string): string =>
    nombre.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');

export class BrandService {
    constructor(
        private readonly brandRepository: IBrandRepository,
        private readonly imageStorage: IImageStorage
    ) { }

    async getAll() {
        return await this.brandRepository.findAll();
    }

    async getActive() {
        return await this.brandRepository.findActive();
    }

    async getBySlug(slug: string) {
        const brand = await this.brandRepository.findBySlug(slug);
        if (!brand) throw new AppError('Marca no encontrada', 404);
        return brand;
    }

    async create({ nombre, descripcion, logo }: BrandInputDto) {
        const slug = this.buildSlug(nombre);
        await this.ensureUnique(nombre, slug);

        return await this.brandRepository.create({ nombre, slug, descripcion, logo });
    }

    async update(id: string, { nombre, descripcion, logo }: BrandInputDto) {
        const brand = await this.brandRepository.findById(id);
        if (!brand) throw new AppError('Marca no encontrada', 404);

        const slug = this.buildSlug(nombre);
        await this.ensureUnique(nombre, slug, id);

        // Sin logo nuevo se conserva el actual.
        const updated = await this.brandRepository.update(id, {
            nombre,
            slug,
            descripcion,
            ...(logo ? { logo } : {}),
        });
        if (!updated) throw new AppError('Marca no encontrada', 404);
        return updated;
    }

    async uploadImage(filePath: string) {
        const { url } = await this.imageStorage.upload(filePath, BRAND_IMAGE_FOLDER);
        return url;
    }

    private buildSlug(nombre: string) {
        const slug = toBrandSlug(nombre);
        if (!slug) throw new AppError('El nombre debe contener letras o números', 400);
        return slug;
    }

    private async ensureUnique(nombre: string, slug: string, excludeId?: string) {
        const conflict = await this.brandRepository.findConflicting(nombre, slug, excludeId);
        if (conflict) throw new AppError('Ya existe una marca con ese nombre', 409);
    }
}
