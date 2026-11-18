// File: backend/src/modules/line/line.service.ts
// Líneas de producto (p. ej. "Galaxy S" de Samsung): agrupan productos de una marca.

import slugify from 'slugify';
import { AppError } from '../../utils/app-error';
import { CreateLineDto, GetLinesQuery, UpdateLineDto } from './line.schema';
import { ILineRepository } from './repositories/line.repository.interface';

export const toLineSlug = (text: string): string => slugify(text, { lower: true, strict: true });

export class LineService {
    constructor(private readonly lineRepository: ILineRepository) { }

    async getAll({ limit, active, brand }: GetLinesQuery) {
        return await this.lineRepository.findAll({ isActive: active, brandId: brand }, limit);
    }

    async getBySlug(slug: string) {
        const line = await this.lineRepository.findActiveBySlug(slug);
        if (!line) throw new AppError('Línea de producto no encontrada', 404);
        return line;
    }

    async getByBrand(brandId: string) {
        return await this.lineRepository.findActiveByBrand(brandId);
    }

    async create(data: CreateLineDto) {
        const slug = this.buildSlug(data.slug ?? data.nombre);
        await this.ensureSlugAvailable(slug);
        await this.ensureReferencesExist(data.brand, data.category);

        return await this.lineRepository.create({ ...data, slug });
    }

    async update(id: string, data: UpdateLineDto) {
        const changes = { ...data };

        // El slug solo cambia si se envía explícitamente: el nombre no lo regenera (URLs estables).
        if (data.slug !== undefined) {
            changes.slug = this.buildSlug(data.slug);
            await this.ensureSlugAvailable(changes.slug, id);
        }
        await this.ensureReferencesExist(data.brand, data.category);

        const line = await this.lineRepository.update(id, changes);
        if (!line) throw new AppError('No se encontró la línea para actualizar', 404);
        return line;
    }

    async delete(id: string) {
        if (await this.lineRepository.isInUse(id)) {
            throw new AppError(
                'No se puede eliminar: existen productos vinculados a esta línea. Primero reasigna o elimina los productos.',
                409
            );
        }

        const deleted = await this.lineRepository.delete(id);
        if (!deleted) throw new AppError('Línea no encontrada', 404);
        return deleted;
    }

    private buildSlug(text: string) {
        const slug = toLineSlug(text);
        if (!slug) throw new AppError('El nombre o slug debe contener letras o números', 400);
        return slug;
    }

    private async ensureSlugAvailable(slug: string, excludeId?: string) {
        if (await this.lineRepository.existsSlug(slug, excludeId)) {
            throw new AppError(`El slug '${slug}' ya está en uso por otra línea.`, 409);
        }
    }

    private async ensureReferencesExist(brandId?: string, categoryId?: string) {
        if (brandId && !(await this.lineRepository.brandExists(brandId))) {
            throw new AppError('La marca indicada no existe', 404);
        }
        if (categoryId && !(await this.lineRepository.categoryExists(categoryId))) {
            throw new AppError('La categoría indicada no existe', 404);
        }
    }
}
