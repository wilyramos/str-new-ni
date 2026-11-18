// File: backend/src/modules/section/section.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { ISection } from '../../models/section.model';
import { CreateSectionSchema, UpdateSectionSchema } from './section.schema';
import { SectionService } from './section.service';
import { ISectionRepository, NewSection, SectionChanges, SectionWithProducts } from './repositories/section.repository.interface';

/** Repositorio en memoria que aplica $set (con notación de puntos) y $unset como Mongo. */
class InMemorySectionRepository implements ISectionRepository {
    sections: ISection[] = [];
    lastChanges: SectionChanges | null = null;

    private asPopulated(section: ISection): SectionWithProducts {
        return {
            ...section,
            blocks: section.blocks.map((b) => ({
                ...b,
                productId: b.productId ? { _id: b.productId, nombre: 'P', slug: 'p' } : undefined,
            })),
        };
    }

    async findActive() {
        return this.sections.filter((s) => s.isActive).map((s) => this.asPopulated(s));
    }

    async findPaginated() {
        return { items: this.sections.map((s) => this.asPopulated(s)), total: this.sections.length };
    }

    async findById(id: string) {
        const section = this.sections.find((s) => String(s._id) === id);
        return section ? this.asPopulated(section) : null;
    }

    async findActiveBySlug(slug: string) {
        const section = this.sections.find((s) => s.slug === slug && s.isActive);
        return section ? this.asPopulated(section) : null;
    }

    async existsSlug(slug: string, excludeId?: string) {
        return this.sections.some((s) => s.slug === slug && String(s._id) !== excludeId);
    }

    async create(data: NewSection) {
        const section: ISection = {
            order: 0,
            isActive: true,
            ...data,
            blocks: data.blocks.map((b) => ({ ...b, productId: b.productId ? new Types.ObjectId(b.productId) : undefined })),
            _id: new Types.ObjectId(),
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.sections.push(section);
        return section;
    }

    async update(id: string, changes: SectionChanges) {
        this.lastChanges = changes;
        const section = this.sections.find((s) => String(s._id) === id);
        if (!section) return null;

        for (const [path, value] of Object.entries(changes.set)) {
            if (path.startsWith('settings.')) (section.settings as Record<string, unknown>)[path.slice(9)] = value;
            else (section as unknown as Record<string, unknown>)[path] = value;
        }
        for (const path of changes.unset) {
            if (path.startsWith('settings.')) delete (section.settings as Record<string, unknown>)[path.slice(9)];
        }
        return this.asPopulated(section);
    }

    async delete(id: string) {
        const index = this.sections.findIndex((s) => String(s._id) === id);
        if (index === -1) return false;
        this.sections.splice(index, 1);
        return true;
    }

    async setOrders() {}
}

const statusOf = (promise: Promise<unknown>) =>
    promise.then(
        () => 'ok',
        (e) => (e instanceof AppError ? e.statusCode : e)
    );

const createBody = (body: object) => CreateSectionSchema.parse({ body }).body;
const updateBody = (body: object) =>
    UpdateSectionSchema.parse({ params: { id: new Types.ObjectId().toString() }, body }).body;

describe('SectionService', () => {
    let repository: InMemorySectionRepository;
    let service: SectionService;

    beforeEach(() => {
        repository = new InMemorySectionRepository();
        service = new SectionService(repository);
    });

    describe('create', () => {
        it('agrega un sufijo si el slug ya existe', async () => {
            await service.create(createBody({ title: 'Ofertas de Verano', type: 'rich_text' }));
            const second = await service.create(createBody({ title: 'Ofertas de verano', type: 'rich_text' }));
            const third = await service.create(createBody({ title: 'Ofertas de verano', type: 'rich_text' }));

            expect([second.slug, third.slug]).toEqual(['ofertas-de-verano-1', 'ofertas-de-verano-2']);
        });

        it('rich_text guarda el texto y descarta bloques', async () => {
            const section = await service.create(
                createBody({ title: 'Texto', type: 'rich_text', settings: { bodyText: 'Hola' }, blocks: [{ imageUrl: 'x.jpg' }] })
            );
            expect(section.blocks).toEqual([]);
            expect(section.settings.bodyText).toBe('Hola');
        });

        it('una cuadrícula descarta el texto', async () => {
            const section = await service.create(
                createBody({ title: 'Grid', type: 'product_grid', settings: { bodyText: 'x', gridColumns: 3 }, blocks: [{ imageUrl: 'a.jpg' }] })
            );
            expect(section.settings).toEqual({ gridColumns: 3 });
        });

        it('un bloque de cuadrícula sin producto, imagen ni video se rechaza (400)', async () => {
            const body = createBody({ title: 'Grid', type: 'product_grid', blocks: [{ title: 'vacío', productId: '' }] });
            expect(await statusOf(service.create(body))).toBe(400);
        });

        it('un bloque de colecciones solo con producto se rechaza (400)', async () => {
            const body = createBody({
                title: 'Destacadas',
                type: 'featured_collections',
                blocks: [{ productId: new Types.ObjectId().toString() }],
            });
            expect(await statusOf(service.create(body))).toBe(400);
        });

        it('más de 8 bloques no pasa la validación', () => {
            const blocks = Array.from({ length: 9 }, () => ({ imageUrl: 'a.jpg' }));
            expect(CreateSectionSchema.safeParse({ body: { title: 'X', type: 'product_grid', blocks } }).success).toBe(false);
        });
    });

    describe('update', () => {
        it('editar una sección de texto sin enviar el tipo conserva su texto', async () => {
            const { _id } = await service.create(createBody({ title: 'Texto', type: 'rich_text', settings: { bodyText: 'Hola' } }));

            const updated = await service.update(String(_id), updateBody({ isActive: false }));

            expect(updated.settings.bodyText).toBe('Hola');
            expect(repository.lastChanges?.unset).not.toContain('settings.bodyText');
        });

        it('pasar a rich_text vacía los bloques', async () => {
            const { _id } = await service.create(createBody({ title: 'Grid', type: 'product_grid', blocks: [{ imageUrl: 'a.jpg' }] }));

            const updated = await service.update(String(_id), updateBody({ type: 'rich_text', settings: { bodyText: 'Nuevo' } }));

            expect(updated.blocks).toEqual([]);
            expect(updated.settings.bodyText).toBe('Nuevo');
        });

        it('pasar de texto a cuadrícula quita el texto', async () => {
            const { _id } = await service.create(createBody({ title: 'Texto', type: 'rich_text', settings: { bodyText: 'Hola' } }));

            const updated = await service.update(String(_id), updateBody({ type: 'product_grid', blocks: [{ imageUrl: 'a.jpg' }] }));

            expect(updated.settings.bodyText).toBeUndefined();
        });

        it('cambiar de tipo sin enviar bloques valida los guardados contra el nuevo tipo (400)', async () => {
            const { _id } = await service.create(
                createBody({ title: 'Grid', type: 'product_grid', blocks: [{ productId: new Types.ObjectId().toString() }] })
            );
            expect(await statusOf(service.update(String(_id), updateBody({ type: 'featured_collections' })))).toBe(400);
        });

        it('un título que choca con otra sección responde 409', async () => {
            await service.create(createBody({ title: 'Novedades', type: 'rich_text' }));
            const { _id } = await service.create(createBody({ title: 'Otra', type: 'rich_text' }));

            expect(await statusOf(service.update(String(_id), updateBody({ title: 'Novedades' })))).toBe(409);
        });

        it('rechaza una sección inexistente (404)', async () => {
            expect(await statusOf(service.update(new Types.ObjectId().toString(), updateBody({ isActive: true })))).toBe(404);
        });
    });

    it('getBySlug solo devuelve secciones activas (404)', async () => {
        await service.create(createBody({ title: 'Oculta', type: 'rich_text', isActive: false }));
        expect(await statusOf(service.getBySlug('oculta'))).toBe(404);
    });
});
