// File: backend/src/modules/page/page.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { IPage } from '../../models/page.model';
import { PageService, toPageSlug } from './page.service';
import { IPageRepository, PageData } from './repositories/page.repository.interface';

class InMemoryPageRepository implements IPageRepository {
    pages: IPage[] = [];

    async findActiveBySlug(slug: string) {
        return this.pages.find((p) => p.slug === slug && p.isActive) ?? null;
    }

    async findPaginated() {
        return { items: this.pages, total: this.pages.length };
    }

    async findById(id: string) {
        return this.pages.find((p) => String(p._id) === id) ?? null;
    }

    async existsSlug(slug: string, excludeId?: string) {
        return this.pages.some((p) => p.slug === slug && String(p._id) !== excludeId);
    }

    async create(data: PageData) {
        const page: IPage = { isActive: true, ...data, _id: new Types.ObjectId(), createdAt: new Date(), updatedAt: new Date() };
        this.pages.push(page);
        return page;
    }

    async update(id: string, data: Partial<PageData>) {
        const page = await this.findById(id);
        if (!page) return null;
        Object.assign(page, data);
        return page;
    }

    async delete(id: string) {
        const index = this.pages.findIndex((p) => String(p._id) === id);
        return index === -1 ? null : this.pages.splice(index, 1)[0];
    }
}

const statusOf = (promise: Promise<unknown>) =>
    promise.then(
        () => 'ok',
        (e) => (e instanceof AppError ? e.statusCode : e)
    );

const content = 'Contenido de la página institucional.';

describe('toPageSlug', () => {
    it('quita tildes y símbolos', () => {
        // Con locale 'es', "&" se traduce como "y"
        expect(toPageSlug('Política de Envíos & Devoluciones')).toBe('politica-de-envios-y-devoluciones');
    });
});

describe('PageService', () => {
    let repository: InMemoryPageRepository;
    let service: PageService;

    beforeEach(() => {
        repository = new InMemoryPageRepository();
        service = new PageService(repository);
    });

    describe('create', () => {
        it('genera el slug desde el título si no se envía', async () => {
            const page = await service.create({ title: 'Preguntas Frecuentes', slug: '', content });
            expect(page.slug).toBe('preguntas-frecuentes');
        });

        it('rechaza rutas reservadas de la tienda (400)', async () => {
            expect(await statusOf(service.create({ title: 'Mi carrito', slug: 'Carrito', content }))).toBe(400);
        });

        it('rechaza un slug repetido (409)', async () => {
            await service.create({ title: 'Soporte', content });
            expect(await statusOf(service.create({ title: 'Otra', slug: 'soporte', content }))).toBe(409);
        });
    });

    describe('update', () => {
        it('cambiar solo el contenido no toca el slug', async () => {
            const { _id } = await service.create({ title: 'Soporte', content });
            const updated = await service.update(String(_id), { content: 'Nuevo contenido de soporte.' });
            expect(updated.slug).toBe('soporte');
        });

        it('slug vacío se deriva del título', async () => {
            const { _id } = await service.create({ title: 'Soporte', content });
            const updated = await service.update(String(_id), { title: 'Centro de Ayuda', slug: '' });
            expect(updated.slug).toBe('centro-de-ayuda');
        });

        it('puede guardar con su propio slug', async () => {
            const { _id } = await service.create({ title: 'Soporte', content });
            expect(await statusOf(service.update(String(_id), { title: 'Soporte', slug: 'soporte' }))).toBe('ok');
        });

        it('no puede tomar el slug de otra página (409)', async () => {
            await service.create({ title: 'Garantía', content });
            const { _id } = await service.create({ title: 'Soporte', content });
            expect(await statusOf(service.update(String(_id), { slug: 'garantia' }))).toBe(409);
        });

        it('una página legal no puede cambiar de ruta (400) pero sí de contenido', async () => {
            const { _id } = await service.create({ title: 'Términos y Condiciones', content });

            expect(await statusOf(service.update(String(_id), { title: 'Términos de uso' }))).toBe(400);
            expect(await statusOf(service.update(String(_id), { title: 'Términos y condiciones', content: 'Texto legal actualizado.' }))).toBe('ok');
        });

        it('rechaza una página inexistente (404)', async () => {
            expect(await statusOf(service.update(new Types.ObjectId().toString(), { content }))).toBe(404);
        });
    });

    describe('delete', () => {
        it('una página legal no se puede eliminar (400)', async () => {
            const { _id } = await service.create({ title: 'Cambios Devoluciones', content });
            expect(await statusOf(service.delete(String(_id)))).toBe(400);
            expect(repository.pages).toHaveLength(1);
        });

        it('elimina una página normal', async () => {
            const { _id } = await service.create({ title: 'Promo verano', content });
            await service.delete(String(_id));
            expect(repository.pages).toHaveLength(0);
        });
    });

    it('getBySlug solo devuelve páginas activas (404)', async () => {
        await service.create({ title: 'Borrador', content, isActive: false });
        expect(await statusOf(service.getBySlug('borrador'))).toBe(404);
    });
});
