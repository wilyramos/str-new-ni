// File: backend/src/modules/line/line.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { IProductLine } from '../../models/line.model';
import { LineService, toLineSlug } from './line.service';
import { ILineRepository, LineData } from './repositories/line.repository.interface';

class InMemoryLineRepository implements ILineRepository {
    lines: IProductLine[] = [];
    brands = new Set<string>();
    categories = new Set<string>();
    linesInUse = new Set<string>();

    async findAll() {
        return [];
    }

    async findActiveBySlug() {
        return null;
    }

    async findActiveByBrand() {
        return [];
    }

    async existsSlug(slug: string, excludeId?: string) {
        return this.lines.some((l) => l.slug === slug && String(l._id) !== excludeId);
    }

    async create(data: LineData) {
        const line: IProductLine = {
            ...data,
            _id: new Types.ObjectId(),
            brand: new Types.ObjectId(data.brand),
            category: data.category ? new Types.ObjectId(data.category) : undefined,
            isActive: data.isActive ?? true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.lines.push(line);
        return line;
    }

    async update(id: string, data: Partial<LineData>) {
        const line = this.lines.find((l) => String(l._id) === id);
        if (!line) return null;
        Object.assign(line, data);
        return line;
    }

    async delete(id: string) {
        const index = this.lines.findIndex((l) => String(l._id) === id);
        if (index === -1) return null;
        return this.lines.splice(index, 1)[0];
    }

    async brandExists(id: string) {
        return this.brands.has(id);
    }

    async categoryExists(id: string) {
        return this.categories.has(id);
    }

    async isInUse(id: string) {
        return this.linesInUse.has(id);
    }
}

const expectAppError = async (promise: Promise<unknown>, statusCode: number) => {
    const error = await promise.then(
        () => null,
        (e) => e
    );
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(statusCode);
};

describe('toLineSlug', () => {
    it('genera slugs en minúsculas y sin símbolos', () => {
        expect(toLineSlug('Galaxy S24+ Ultra')).toBe('galaxy-s24-ultra');
        expect(toLineSlug('iPhone Pro Máx')).toBe('iphone-pro-max');
    });
});

describe('LineService', () => {
    const brandId = new Types.ObjectId().toString();
    const categoryId = new Types.ObjectId().toString();

    let repository: InMemoryLineRepository;
    let service: LineService;

    beforeEach(() => {
        repository = new InMemoryLineRepository();
        repository.brands.add(brandId);
        repository.categories.add(categoryId);
        service = new LineService(repository);
    });

    describe('create', () => {
        it('genera el slug desde el nombre', async () => {
            const line = await service.create({ nombre: 'Galaxy S', brand: brandId });
            expect(line.slug).toBe('galaxy-s');
        });

        it('normaliza un slug enviado', async () => {
            const line = await service.create({ nombre: 'Galaxy S', slug: 'Mi Slug Raro!', brand: brandId });
            expect(line.slug).toBe('mi-slug-raro');
        });

        it('detecta duplicados aunque cambien las mayúsculas (409)', async () => {
            await service.create({ nombre: 'iPhone', brand: brandId });
            await expectAppError(service.create({ nombre: 'IPHONE', brand: brandId }), 409);
            expect(repository.lines).toHaveLength(1);
        });

        it('rechaza una marca inexistente (404)', async () => {
            await expectAppError(service.create({ nombre: 'X', brand: new Types.ObjectId().toString() }), 404);
        });

        it('rechaza una categoría inexistente (404)', async () => {
            await expectAppError(
                service.create({ nombre: 'X', brand: brandId, category: new Types.ObjectId().toString() }),
                404
            );
        });

        it('acepta una categoría existente', async () => {
            const line = await service.create({ nombre: 'X', brand: brandId, category: categoryId });
            expect(String(line.category)).toBe(categoryId);
        });
    });

    describe('update', () => {
        it('cambiar el nombre no cambia el slug', async () => {
            const { _id } = await service.create({ nombre: 'Galaxy S', brand: brandId });

            const updated = await service.update(String(_id), { nombre: 'Galaxy S Series' });

            expect(updated).toMatchObject({ nombre: 'Galaxy S Series', slug: 'galaxy-s' });
        });

        it('un slug enviado se normaliza y se valida contra las demás líneas (409)', async () => {
            await service.create({ nombre: 'Redmi', brand: brandId });
            const { _id } = await service.create({ nombre: 'Poco', brand: brandId });

            await expectAppError(service.update(String(_id), { slug: 'REDMI' }), 409);
            await expect(service.update(String(_id), { slug: 'Poco X' })).resolves.toMatchObject({ slug: 'poco-x' });
        });

        it('puede reenviar su propio slug', async () => {
            const { _id } = await service.create({ nombre: 'Redmi', brand: brandId });
            await expect(service.update(String(_id), { slug: 'redmi' })).resolves.toBeTruthy();
        });

        it('rechaza una línea inexistente (404)', async () => {
            await expectAppError(service.update(new Types.ObjectId().toString(), { nombre: 'X' }), 404);
        });
    });

    describe('delete', () => {
        it('elimina una línea sin productos', async () => {
            const { _id } = await service.create({ nombre: 'Moto G', brand: brandId });
            await service.delete(String(_id));
            expect(repository.lines).toHaveLength(0);
        });

        it('rechaza eliminar una línea con productos (409)', async () => {
            const { _id } = await service.create({ nombre: 'Moto G', brand: brandId });
            repository.linesInUse.add(String(_id));

            await expectAppError(service.delete(String(_id)), 409);
            expect(repository.lines).toHaveLength(1);
        });

        it('rechaza una línea inexistente (404)', async () => {
            await expectAppError(service.delete(new Types.ObjectId().toString()), 404);
        });
    });

    it('getBySlug rechaza un slug inexistente (404)', async () => {
        await expectAppError(service.getBySlug('nada'), 404);
    });
});
