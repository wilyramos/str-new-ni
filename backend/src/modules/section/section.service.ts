// File: backend/src/modules/section/section.service.ts
// Secciones de la página de inicio. Cada tipo exige contenido distinto:
//   - rich_text: solo texto (settings.bodyText), sin bloques.
//   - product_grid: bloques con producto, imagen o video.
//   - featured_collections: bloques con imagen o video.

import slugify from 'slugify';
import { AppError } from '../../utils/app-error';
import { SectionType } from '../../models/section.model';
import {
    CreateSectionDto,
    GetSectionsQuery,
    ReorderSectionItem,
    SectionBlockDto,
    UpdateSectionDto,
} from './section.schema';
import { ISectionRepository, SectionChanges } from './repositories/section.repository.interface';

export const toSectionSlug = (text: string): string => slugify(text, { lower: true, strict: true, trim: true, locale: 'es' });

export class SectionService {
    constructor(private readonly sectionRepository: ISectionRepository) { }

    async getActive() {
        return await this.sectionRepository.findActive();
    }

    async getAll({ page, limit }: GetSectionsQuery) {
        const { items, total } = await this.sectionRepository.findPaginated(page, limit);
        return { items, total, page, limit };
    }

    async getById(id: string) {
        const section = await this.sectionRepository.findById(id);
        if (!section) throw new AppError('La sección solicitada no existe.', 404);
        return section;
    }

    async getBySlug(slug: string) {
        const section = await this.sectionRepository.findActiveBySlug(slug);
        if (!section) throw new AppError(`Sección '${slug}' no encontrada o inactiva.`, 404);
        return section;
    }

    async create(data: CreateSectionDto) {
        const isRichText = data.type === 'rich_text';
        if (!isRichText) this.validateBlocks(data.type, data.blocks ?? []);

        const slug = await this.uniqueSlug(this.buildSlug(data.title));
        const { bodyText, ...otherSettings } = data.settings ?? {};

        return await this.sectionRepository.create({
            ...data,
            slug,
            // El texto solo aplica a rich_text y los bloques solo al resto.
            settings: isRichText ? { ...otherSettings, bodyText } : otherSettings,
            blocks: isRichText ? [] : (data.blocks ?? []),
        });
    }

    async update(id: string, data: UpdateSectionDto) {
        const current = await this.sectionRepository.findById(id);
        if (!current) throw new AppError('No se encontró la sección para procesar los cambios.', 404);

        // Si no se envía el tipo, las reglas se aplican según el tipo guardado.
        const type: SectionType = data.type ?? current.type;
        const { settings, blocks, ...fields } = data;
        const changes: SectionChanges = { set: { ...fields }, unset: [] };

        if (data.title) {
            const slug = this.buildSlug(data.title);
            if (await this.sectionRepository.existsSlug(slug, id)) {
                throw new AppError(`El título genera el slug '${slug}', ya usado por otra sección.`, 409);
            }
            changes.set.slug = slug;
        }

        if (settings?.gridColumns !== undefined) changes.set['settings.gridColumns'] = settings.gridColumns;

        if (type === 'rich_text') {
            if (settings?.bodyText !== undefined) changes.set['settings.bodyText'] = settings.bodyText;
            changes.set.blocks = [];
        } else {
            if (blocks !== undefined) {
                this.validateBlocks(type, blocks);
                changes.set.blocks = blocks;
            } else if (data.type && data.type !== current.type) {
                // Cambió de tipo sin enviar bloques: los guardados deben cumplir las reglas del nuevo tipo.
                this.validateBlocks(type, current.blocks.map((b) => ({ ...b, productId: b.productId ? String(b.productId._id) : undefined })));
            }
            changes.unset.push('settings.bodyText');
        }

        const updated = await this.sectionRepository.update(id, changes);
        if (!updated) throw new AppError('No se encontró la sección para procesar los cambios.', 404);
        return updated;
    }

    async delete(id: string) {
        if (!(await this.sectionRepository.delete(id))) {
            throw new AppError('No se encontró la sección a eliminar.', 404);
        }
    }

    async reorder(items: ReorderSectionItem[]) {
        await this.sectionRepository.setOrders(items);
    }

    private validateBlocks(type: SectionType, blocks: Pick<SectionBlockDto, 'productId' | 'imageUrl' | 'videoUrl'>[]) {
        blocks.forEach((block, index) => {
            const position = index + 1;
            if (type === 'product_grid' && !block.productId && !block.imageUrl && !block.videoUrl) {
                throw new AppError(`El bloque #${position} de la cuadrícula requiere un producto, una imagen o un video.`, 400);
            }
            if (type === 'featured_collections' && !block.imageUrl && !block.videoUrl) {
                throw new AppError(`El bloque #${position} requiere una imagen o un video.`, 400);
            }
        });
    }

    private buildSlug(title: string) {
        const slug = toSectionSlug(title);
        if (!slug) throw new AppError('El título debe contener letras o números.', 400);
        return slug;
    }

    /** Al crear, si el slug existe se agrega un sufijo numérico (-1, -2, ...). */
    private async uniqueSlug(base: string) {
        let slug = base;
        for (let suffix = 1; await this.sectionRepository.existsSlug(slug); suffix++) {
            slug = `${base}-${suffix}`;
        }
        return slug;
    }
}
