// File: backend/src/modules/page/page.service.ts
// Páginas institucionales: protege rutas reservadas de la tienda y las páginas legales obligatorias.

import slugify from 'slugify';
import { AppError } from '../../utils/app-error';
import { CreatePageDto, GetPagesQuery, UpdatePageDto } from './page.schema';
import { IPageRepository } from './repositories/page.repository.interface';

/** Rutas del e-commerce que una página no puede ocupar. */
export const RESERVED_SLUGS = [
    'admin', 'api', 'pos', 'staff', 'auth', 'carrito', 'catalogo',
    'categorias', 'checkout', 'checkout-result', 'colecciones',
    'libro-de-reclamaciones', 'novedades', 'ofertas', 'productos',
    'profile', 'search', 'track-order', 'login', 'registro', 'perfil',
];

/** Páginas legales obligatorias: no se pueden eliminar ni cambiar de ruta. */
export const IMMUTABLE_SLUGS = ['terminos-y-condiciones', 'cambios-devoluciones'];

export const toPageSlug = (text: string): string => slugify(text, { lower: true, strict: true, trim: true, locale: 'es' });

export class PageService {
    constructor(private readonly pageRepository: IPageRepository) { }

    async getBySlug(slug: string) {
        const page = await this.pageRepository.findActiveBySlug(slug);
        if (!page) throw new AppError('La página solicitada no está disponible o no existe.', 404);
        return page;
    }

    async getAll({ page, limit }: GetPagesQuery) {
        const { items, total } = await this.pageRepository.findPaginated(page, limit);
        return { items, total, page, limit };
    }

    async getById(id: string) {
        const page = await this.pageRepository.findById(id);
        if (!page) throw new AppError('La página solicitada no existe.', 404);
        return page;
    }

    async create(data: CreatePageDto) {
        const slug = this.buildSlug(data.slug || data.title);
        await this.ensureSlugAvailable(slug);

        return await this.pageRepository.create({ ...data, slug });
    }

    async update(id: string, data: UpdatePageDto) {
        const current = await this.pageRepository.findById(id);
        if (!current) throw new AppError('No se localizó la página para aplicar la actualización.', 404);

        const changes = { ...data };
        delete changes.slug;

        // La ruta se recalcula si se envía slug o título (slug vacío = derivado del título).
        const slugSource = data.slug || data.title;
        if (slugSource) {
            const slug = this.buildSlug(slugSource);

            if (IMMUTABLE_SLUGS.includes(current.slug) && slug !== current.slug) {
                throw new AppError(`No está permitido modificar la ruta de la página legal obligatoria '/${current.slug}'.`, 400);
            }
            if (slug !== current.slug) await this.ensureSlugAvailable(slug, id);

            Object.assign(changes, { slug });
        }

        const updated = await this.pageRepository.update(id, changes);
        if (!updated) throw new AppError('No se localizó la página para aplicar la actualización.', 404);
        return updated;
    }

    async delete(id: string) {
        const page = await this.pageRepository.findById(id);
        if (!page) throw new AppError('No se encontró la página seleccionada para eliminar.', 404);

        if (IMMUTABLE_SLUGS.includes(page.slug)) {
            throw new AppError(`La página '/${page.slug}' es obligatoria por cumplimiento legal y no puede eliminarse.`, 400);
        }

        const deleted = await this.pageRepository.delete(id);
        if (!deleted) throw new AppError('No se encontró la página seleccionada para eliminar.', 404);
        return deleted;
    }

    private buildSlug(text: string) {
        const slug = toPageSlug(text);
        if (!slug) throw new AppError('El título o slug debe contener letras o números.', 400);
        if (RESERVED_SLUGS.includes(slug)) {
            throw new AppError(`La ruta '/${slug}' está reservada para una sección del e-commerce.`, 400);
        }
        return slug;
    }

    private async ensureSlugAvailable(slug: string, excludeId?: string) {
        if (await this.pageRepository.existsSlug(slug, excludeId)) {
            throw new AppError('El slug generado o provisto ya está registrado por otra página.', 409);
        }
    }
}
