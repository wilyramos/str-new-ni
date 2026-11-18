// File: backend/src/modules/brand/brand.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { IBrand } from '../../models/brand.model';
import { BRAND_IMAGE_FOLDER, BrandService, toBrandSlug } from './brand.service';
import { BrandData, IBrandRepository, IImageStorage } from './repositories/brand.repository.interface';

class InMemoryBrandRepository implements IBrandRepository {
    brands: IBrand[] = [];

    async findAll() {
        return this.brands;
    }

    async findActive() {
        return this.brands.filter((b) => b.isActive);
    }

    async findById(id: string) {
        return this.brands.find((b) => String(b._id) === id) ?? null;
    }

    async findBySlug(slug: string) {
        return this.brands.find((b) => b.slug === slug) ?? null;
    }

    async findConflicting(nombre: string, slug: string, excludeId?: string) {
        return (
            this.brands.find(
                (b) =>
                    String(b._id) !== excludeId &&
                    (b.slug === slug || b.nombre.toLowerCase() === nombre.toLowerCase())
            ) ?? null
        );
    }

    async create(data: BrandData) {
        const brand: IBrand = { ...data, _id: new Types.ObjectId(), isActive: true, createdAt: new Date(), updatedAt: new Date() };
        this.brands.push(brand);
        return brand;
    }

    async update(id: string, data: Partial<BrandData>) {
        const brand = await this.findById(id);
        if (!brand) return null;
        Object.assign(brand, data);
        return brand;
    }
}

class FakeImageStorage implements IImageStorage {
    calls: { filePath: string; folder: string }[] = [];

    async upload(filePath: string, folder: string) {
        this.calls.push({ filePath, folder });
        return { url: `https://cdn.test/${folder}/logo.png` };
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

describe('toBrandSlug', () => {
    it('conserva el algoritmo de los slugs existentes', () => {
        expect(toBrandSlug('Samsung Galaxy')).toBe('samsung-galaxy');
        expect(toBrandSlug('Apple (USA)!')).toBe('apple-usa');
    });
});

describe('BrandService', () => {
    let repository: InMemoryBrandRepository;
    let storage: FakeImageStorage;
    let service: BrandService;

    beforeEach(() => {
        repository = new InMemoryBrandRepository();
        storage = new FakeImageStorage();
        service = new BrandService(repository, storage);
    });

    describe('create', () => {
        it('crea la marca con su slug', async () => {
            const brand = await service.create({ nombre: 'Xiaomi Mi', descripcion: 'Tecnología' });

            expect(brand).toMatchObject({ nombre: 'Xiaomi Mi', slug: 'xiaomi-mi', descripcion: 'Tecnología' });
        });

        it('rechaza un nombre repetido aunque cambien las mayúsculas (409)', async () => {
            await service.create({ nombre: 'Samsung', descripcion: 'a' });
            await expectAppError(service.create({ nombre: 'SAMSUNG', descripcion: 'b' }), 409);
            expect(repository.brands).toHaveLength(1);
        });

        it('rechaza un nombre distinto que genera el mismo slug (409)', async () => {
            await service.create({ nombre: 'LG Mobile', descripcion: 'a' });
            await expectAppError(service.create({ nombre: 'LG Mobile!', descripcion: 'b' }), 409);
        });

        it('rechaza un nombre sin letras ni números (400)', async () => {
            await expectAppError(service.create({ nombre: '!!!', descripcion: 'a' }), 400);
        });
    });

    describe('update', () => {
        it('actualiza nombre, slug y descripción', async () => {
            const { _id } = await service.create({ nombre: 'Huawei', descripcion: 'a', logo: 'https://cdn.test/h.png' });

            const updated = await service.update(String(_id), { nombre: 'Huawei Pro', descripcion: 'b' });

            expect(updated).toMatchObject({ nombre: 'Huawei Pro', slug: 'huawei-pro', descripcion: 'b' });
        });

        it('conserva el logo si no se envía uno nuevo', async () => {
            const { _id } = await service.create({ nombre: 'Huawei', descripcion: 'a', logo: 'https://cdn.test/h.png' });

            const updated = await service.update(String(_id), { nombre: 'Huawei', descripcion: 'a' });

            expect(updated.logo).toBe('https://cdn.test/h.png');
        });

        it('permite guardar sin cambiar el nombre (no choca consigo misma)', async () => {
            const { _id } = await service.create({ nombre: 'Motorola', descripcion: 'a' });

            await expect(service.update(String(_id), { nombre: 'Motorola', descripcion: 'b' })).resolves.toBeTruthy();
        });

        it('rechaza tomar el nombre de otra marca (409)', async () => {
            await service.create({ nombre: 'Apple', descripcion: 'a' });
            const { _id } = await service.create({ nombre: 'Oppo', descripcion: 'b' });

            await expectAppError(service.update(String(_id), { nombre: 'apple', descripcion: 'b' }), 409);
        });

        it('rechaza una marca inexistente (404)', async () => {
            await expectAppError(service.update(String(new Types.ObjectId()), { nombre: 'X', descripcion: 'y' }), 404);
        });
    });

    describe('consultas', () => {
        it('getActive excluye las inactivas', async () => {
            await service.create({ nombre: 'Activa', descripcion: 'a' });
            const inactive = await service.create({ nombre: 'Inactiva', descripcion: 'b' });
            inactive.isActive = false;

            expect((await service.getActive()).map((b) => b.nombre)).toEqual(['Activa']);
        });

        it('getBySlug rechaza un slug inexistente (404)', async () => {
            await expectAppError(service.getBySlug('no-existe'), 404);
        });
    });

    it('uploadImage sube a la carpeta de marcas y devuelve la URL', async () => {
        const url = await service.uploadImage('/tmp/abc');

        expect(storage.calls).toEqual([{ filePath: '/tmp/abc', folder: BRAND_IMAGE_FOLDER }]);
        expect(url).toBe('https://cdn.test/brands/logo.png');
    });
});
