// File: backend/src/modules/collection/collection.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { ICollection } from '../../models/collection.model';
import { CreateCollectionSchema, UpdateCollectionSchema } from './collection.schema';
import { CollectionService } from './collection.service';
import { CollectionData, ICollectionRepository } from './repositories/collection.repository.interface';

class InMemoryCollectionRepository implements ICollectionRepository {
    collections: ICollection[] = [];
    homepageAt: Date | null = null;
    added: { collectionId: string; productIds: string[] } | null = null;

    private alive() {
        return this.collections.filter((c) => !c.deletedAt);
    }

    async findAll() {
        return this.alive();
    }

    async findById(id: string) {
        return this.alive().find((c) => String(c._id) === id) ?? null;
    }

    async findActiveBySlug(slug: string) {
        return this.alive().find((c) => c.slug === slug && c.isActive) ?? null;
    }

    async findHomepageAt(at: Date) {
        this.homepageAt = at;
        return this.alive().filter((c) => c.showInHomepage);
    }

    async findPromotionsAt() {
        return [];
    }

    async findSlugsLike(base: string, excludeId?: string) {
        const pattern = new RegExp(`^${base}(-\\d+)?$`);
        return this.alive().filter((c) => pattern.test(c.slug) && String(c._id) !== excludeId).map((c) => c.slug);
    }

    async existsName(name: string, excludeId?: string) {
        return this.alive().some((c) => c.name === name && String(c._id) !== excludeId);
    }

    async create(data: Parameters<ICollectionRepository['create']>[0]) {
        const collection: ICollection = {
            order: 0,
            isActive: true,
            showInHomepage: false,
            homepageOrder: 0,
            maxHomepageItems: 8,
            homepageLayout: 'grid',
            ...data,
            isSystem: false,
            _id: new Types.ObjectId(),
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.collections.push(collection);
        return collection;
    }

    async update(id: string, data: CollectionData) {
        const collection = await this.findById(id);
        if (!collection) return null;
        Object.assign(collection, data);
        return collection;
    }

    async softDelete(id: string) {
        const collection = await this.findById(id);
        if (!collection || collection.isSystem) return null;
        collection.deletedAt = new Date();
        return collection;
    }

    async setPositions() {}

    async findProducts() {
        return { products: [], total: 45 };
    }

    async findHomepageProducts(_id: string, limit: number) {
        return Array.from({ length: limit }, () => ({ _id: new Types.ObjectId(), nombre: 'p', slug: 'p' }));
    }

    async addProducts(collectionId: string, productIds: string[]) {
        this.added = { collectionId, productIds };
    }

    async removeProduct() {}
}

const statusOf = (promise: Promise<unknown>) =>
    promise.then(
        () => 'ok',
        (e) => (e instanceof AppError ? e.statusCode : e)
    );

const createBody = (body: object) => CreateCollectionSchema.parse({ body }).body;
const updateBody = (body: object) =>
    UpdateCollectionSchema.parse({ params: { id: new Types.ObjectId().toString() }, body }).body;

describe('CollectionService', () => {
    const now = new Date(2026, 10, 20, 12, 0, 0);
    let repository: InMemoryCollectionRepository;
    let service: CollectionService;

    beforeEach(() => {
        repository = new InMemoryCollectionRepository();
        service = new CollectionService(repository, () => now);
    });

    describe('create', () => {
        it('genera el slug desde el nombre y nunca crea colecciones del sistema', async () => {
            const collection = await service.create(createBody({ name: 'Black Friday 2026', type: 'seasonal', isSystem: true }));
            expect(collection).toMatchObject({ slug: 'black-friday-2026', isSystem: false });
        });

        it('si el slug existe usa el siguiente sufijo libre', async () => {
            await service.create(createBody({ name: 'Ofertas', type: 'on_sale' }));
            await service.create(createBody({ name: 'Ofertas 2', slug: 'ofertas-3', type: 'on_sale' }));

            const third = await service.create(createBody({ name: 'Otras ofertas', slug: 'Ofertas', type: 'on_sale' }));

            expect(third.slug).toBe('ofertas-4');
        });

        it('rechaza un nombre repetido (409)', async () => {
            await service.create(createBody({ name: 'Gamer', type: 'theme' }));
            expect(await statusOf(service.create(createBody({ name: 'Gamer', type: 'theme' })))).toBe(409);
        });

        it('rechaza fechas invertidas (400)', async () => {
            const body = createBody({ name: 'Navidad', type: 'seasonal', startsAt: '2026-12-25', endsAt: '2026-12-01' });
            expect(await statusOf(service.create(body))).toBe(400);
        });
    });

    describe('update', () => {
        it('valida fechas combinando lo enviado con lo guardado (400)', async () => {
            const { _id } = await service.create(createBody({ name: 'Navidad', type: 'seasonal', startsAt: '2026-12-01' }));
            expect(await statusOf(service.update(String(_id), updateBody({ endsAt: '2026-11-01' })))).toBe(400);
        });

        it('conservar su propio slug no agrega sufijo', async () => {
            const { _id } = await service.create(createBody({ name: 'Gamer', type: 'theme' }));
            const updated = await service.update(String(_id), updateBody({ slug: 'gamer', description: 'x' }));
            expect(updated.slug).toBe('gamer');
        });

        it('cambiar el nombre no cambia el slug', async () => {
            const { _id } = await service.create(createBody({ name: 'Gamer', type: 'theme' }));
            const updated = await service.update(String(_id), updateBody({ name: 'Zona Gamer' }));
            expect(updated.slug).toBe('gamer');
        });

        it('no puede tomar el nombre de otra colección (409)', async () => {
            await service.create(createBody({ name: 'Gamer', type: 'theme' }));
            const { _id } = await service.create(createBody({ name: 'Oficina', type: 'theme' }));
            expect(await statusOf(service.update(String(_id), updateBody({ name: 'Gamer' })))).toBe(409);
        });
    });

    describe('delete', () => {
        it('una colección del sistema no se elimina (403)', async () => {
            const collection = await service.create(createBody({ name: 'Novedades', type: 'new_arrivals' }));
            collection.isSystem = true;
            expect(await statusOf(service.delete(String(collection._id)))).toBe(403);
        });

        it('una colección eliminada ya no se encuentra (404)', async () => {
            const { _id } = await service.create(createBody({ name: 'Temporal', type: 'theme' }));
            await service.delete(String(_id));
            expect(await statusOf(service.getById(String(_id)))).toBe(404);
        });
    });

    describe('tienda', () => {
        it('getPublicBySlug oculta colecciones fuera de vigencia (404)', async () => {
            await service.create(createBody({ name: 'Futura', type: 'seasonal', startsAt: '2026-12-01' }));
            expect(await statusOf(service.getPublicBySlug('futura', { page: 1, limit: 20 }))).toBe(404);
        });

        it('getPublicBySlug devuelve la colección con su paginación', async () => {
            await service.create(createBody({ name: 'Vigente', type: 'seasonal', startsAt: '2026-11-01', endsAt: '2026-11-30' }));

            const result = await service.getPublicBySlug('vigente', { page: 2, limit: 20 });

            expect(result.collection.name).toBe('Vigente');
            expect(result.pagination).toEqual({ total: 45, page: 2, limit: 20, pages: 3 });
        });

        it('cada sección del inicio trae hasta maxHomepageItems productos', async () => {
            await service.create(createBody({ name: 'Inicio', type: 'featured', showInHomepage: true, maxHomepageItems: 3 }));

            const sections = await service.getHomepageSections();

            expect(repository.homepageAt).toEqual(now);
            expect(sections[0].products).toHaveLength(3);
        });
    });

    it('addProducts exige que la colección exista (404)', async () => {
        expect(await statusOf(service.addProducts(new Types.ObjectId().toString(), [new Types.ObjectId().toString()]))).toBe(404);
        expect(repository.added).toBeNull();
    });
});
