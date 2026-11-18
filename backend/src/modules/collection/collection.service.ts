// File: backend/src/modules/collection/collection.service.ts
import slugify from 'slugify';
import { AppError } from '../../utils/app-error';
import { ICollection } from '../../models/collection.model';
import {
    CreateCollectionDto,
    GetCollectionsQuery,
    PaginationQuery,
    UpdateCollectionDto,
} from './collection.schema';
import { ICollectionRepository } from './repositories/collection.repository.interface';

export const toCollectionSlug = (text: string): string => slugify(text, { lower: true, strict: true, trim: true });

type DateRange = Pick<ICollection, 'startsAt' | 'endsAt'>;

export class CollectionService {
    constructor(
        private readonly collectionRepository: ICollectionRepository,
        private readonly now: () => Date = () => new Date()
    ) { }

    // ── Administración ───────────────────────────────────────────────────

    async getAll({ active, type, homepage }: GetCollectionsQuery) {
        return await this.collectionRepository.findAll({ isActive: active, type, showInHomepage: homepage });
    }

    async getById(id: string) {
        const collection = await this.collectionRepository.findById(id);
        if (!collection) throw new AppError('Colección no encontrada', 404);
        return collection;
    }

    async create(data: CreateCollectionDto) {
        this.validateDates(data);
        await this.ensureNameAvailable(data.name);
        const slug = await this.resolveSlug(data.slug || data.name);

        return await this.collectionRepository.create({ ...data, slug });
    }

    async update(id: string, data: UpdateCollectionDto) {
        const current = await this.getById(id);

        // Las fechas se validan combinando lo enviado con lo guardado.
        this.validateDates({
            startsAt: data.startsAt !== undefined ? data.startsAt : current.startsAt,
            endsAt: data.endsAt !== undefined ? data.endsAt : current.endsAt,
        });
        if (data.name && data.name !== current.name) await this.ensureNameAvailable(data.name, id);

        const changes = { ...data };
        if (data.slug) changes.slug = await this.resolveSlug(data.slug, id);
        else delete changes.slug;

        const updated = await this.collectionRepository.update(id, changes);
        if (!updated) throw new AppError('Colección no encontrada', 404);
        return updated;
    }

    async delete(id: string) {
        const collection = await this.getById(id);
        if (collection.isSystem) throw new AppError('Las colecciones del sistema no pueden eliminarse', 403);

        const deleted = await this.collectionRepository.softDelete(id);
        if (!deleted) throw new AppError('Colección no encontrada', 404);
        return deleted;
    }

    async reorder(orderedIds: string[]) {
        await this.collectionRepository.setPositions('order', orderedIds, false);
    }

    async reorderHomepage(orderedIds: string[]) {
        await this.collectionRepository.setPositions('homepageOrder', orderedIds, true);
    }

    // ── Productos ────────────────────────────────────────────────────────

    async getProducts(id: string, { page, limit }: PaginationQuery) {
        const { products, total } = await this.collectionRepository.findProducts(id, (page - 1) * limit, limit);
        return { products, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
    }

    async addProducts(id: string, productIds: string[]) {
        await this.getById(id);
        await this.collectionRepository.addProducts(id, productIds);
    }

    async removeProduct(id: string, productId: string) {
        await this.collectionRepository.removeProduct(id, productId);
    }

    // ── Tienda ───────────────────────────────────────────────────────────

    /** Colección pública con sus productos, solo si está activa y vigente. */
    async getPublicBySlug(slug: string, pagination: PaginationQuery) {
        const collection = await this.collectionRepository.findActiveBySlug(slug);
        if (!collection || !this.isWithinDates(collection)) throw new AppError('Colección no encontrada', 404);

        return { collection, ...(await this.getProducts(String(collection._id), pagination)) };
    }

    async getActive() {
        return await this.collectionRepository.findAll({ isActive: true });
    }

    async getActivePromotions() {
        return await this.collectionRepository.findPromotionsAt(this.now());
    }

    /** Secciones del inicio: cada colección vigente con sus productos más recientes. */
    async getHomepageSections() {
        const collections = await this.collectionRepository.findHomepageAt(this.now());
        return await Promise.all(
            collections.map(async (collection) => ({
                collection,
                products: await this.collectionRepository.findHomepageProducts(String(collection._id), collection.maxHomepageItems),
            }))
        );
    }

    // ── Helpers ──────────────────────────────────────────────────────────

    private isWithinDates({ startsAt, endsAt }: DateRange) {
        const now = this.now();
        return (!startsAt || startsAt <= now) && (!endsAt || endsAt >= now);
    }

    private validateDates({ startsAt, endsAt }: DateRange) {
        if (startsAt && endsAt && new Date(startsAt) >= new Date(endsAt)) {
            throw new AppError('La fecha de fin debe ser posterior a la de inicio', 400);
        }
    }

    private async ensureNameAvailable(name: string, excludeId?: string) {
        if (await this.collectionRepository.existsName(name, excludeId)) {
            throw new AppError(`Ya existe una colección llamada '${name}'`, 409);
        }
    }

    /** Slug libre: si ya existe, agrega el siguiente sufijo numérico disponible (-1, -2, ...). */
    private async resolveSlug(source: string, excludeId?: string) {
        const base = toCollectionSlug(source);
        if (!base) throw new AppError('El nombre o slug debe contener letras o números', 400);

        const taken = await this.collectionRepository.findSlugsLike(base, excludeId);
        if (!taken.includes(base)) return base;

        const highest = Math.max(0, ...taken.map((slug) => Number(slug.match(/-(\d+)$/)?.[1] ?? 0)));
        return `${base}-${highest + 1}`;
    }
}
