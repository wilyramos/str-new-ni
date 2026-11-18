// File: backend/src/modules/media/media.service.test.ts
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { existsSync } from 'fs';
import { mkdtemp, rm, writeFile } from 'fs/promises';
import os from 'os';
import path from 'path';
import { AppError } from '../../utils/app-error';
import { MAX_IMAGE_SIZE_BYTES } from './media.constants';
import { IMedia, MediaFolder, ResourceType } from '../../models/media.model';
import { RegisterMediaSchema } from './media.schema';
import { MediaService } from './media.service';
import { IMediaRepository, IMediaStorage, NewMedia, StoredFile } from './repositories/media.repository.interface';

class InMemoryMediaRepository implements IMediaRepository {
    items: IMedia[] = [];
    failCreate = false;

    async create(data: NewMedia) {
        if (this.failCreate) throw new Error('fallo de base de datos');
        const media: IMedia = {
            ...data,
            folder: data.folder,
            _id: new Types.ObjectId(),
            uploadedBy: data.uploadedBy ? new Types.ObjectId(data.uploadedBy) : undefined,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.items.push(media);
        return media;
    }

    async findById(id: string) {
        return this.items.find((m) => String(m._id) === id) ?? null;
    }

    async findByFolder(folder: MediaFolder) {
        const items = this.items.filter((m) => m.folder === folder);
        return { items, total: items.length };
    }

    async deleteById(id: string) {
        this.items = this.items.filter((m) => String(m._id) !== id);
    }
}

class FakeStorage implements IMediaStorage {
    destroyed: { publicId: string; resourceType: ResourceType }[] = [];

    private stored(folder: MediaFolder, resourceType: ResourceType): StoredFile {
        const publicId = `${folder}/${new Types.ObjectId()}`;
        return { publicId, secureUrl: `https://res.cloudinary.com/tienda/${publicId}`, format: 'webp', bytes: 10, resourceType };
    }

    async uploadImage(_filePath: string, folder: MediaFolder) {
        return this.stored(folder, 'image');
    }

    async uploadVideo(_filePath: string, folder: MediaFolder) {
        return this.stored(folder, 'video');
    }

    async destroy(publicId: string, resourceType: ResourceType) {
        this.destroyed.push({ publicId, resourceType });
    }

    signUpload(publicId: string) {
        return { signature: 'firma', timestamp: 1, publicId, apiKey: 'key', cloudName: 'tienda' };
    }

    ownsUrl(url: string) {
        return url.startsWith('https://res.cloudinary.com/tienda/');
    }
}

describe('MediaService', () => {
    let dir: string;
    let repository: InMemoryMediaRepository;
    let storage: FakeStorage;
    let service: MediaService;

    const tempFile = async (name: string, size = 10) => {
        const file = path.join(dir, name);
        await writeFile(file, Buffer.alloc(size));
        return file;
    };

    beforeEach(async () => {
        dir = await mkdtemp(path.join(os.tmpdir(), 'media-test-'));
        repository = new InMemoryMediaRepository();
        storage = new FakeStorage();
        service = new MediaService(repository, storage);
    });

    afterEach(async () => {
        await rm(dir, { recursive: true, force: true });
    });

    describe('uploadMany', () => {
        it('sube imágenes y videos, informa los rechazados y borra todos los temporales', async () => {
            const image = await tempFile('a.jpg');
            const video = await tempFile('b.mp4');
            const text = await tempFile('c.txt');

            const { uploaded, failed } = await service.uploadMany(
                [
                    { path: image, mimetype: 'image/jpeg', originalName: 'a.jpg' },
                    { path: video, mimetype: 'video/mp4', originalName: 'b.mp4' },
                    { path: text, mimetype: 'text/plain', originalName: 'c.txt' },
                ],
                'products',
                new Types.ObjectId().toString()
            );

            expect(uploaded.map((m) => m.resourceType)).toEqual(['image', 'video']);
            expect(failed).toEqual([{ index: 2, filename: 'c.txt', reason: 'Tipo de archivo no soportado: text/plain' }]);
            expect([image, video, text].some((f) => existsSync(f))).toBe(false);
        });

        it('rechaza una imagen que supera el límite sin subirla', async () => {
            const big = await tempFile('big.png', MAX_IMAGE_SIZE_BYTES + 1);

            const { uploaded, failed } = await service.uploadMany([{ path: big, mimetype: 'image/png', originalName: 'big.png' }], 'banners');

            expect(uploaded).toHaveLength(0);
            expect(failed[0].reason).toContain('supera el límite');
            expect(existsSync(big)).toBe(false);
        });

        it('si falla el registro, borra el archivo ya subido a Cloudinary', async () => {
            repository.failCreate = true;
            const image = await tempFile('a.jpg');

            const { failed } = await service.uploadMany([{ path: image, mimetype: 'image/jpeg', originalName: 'a.jpg' }], 'products');

            expect(failed).toHaveLength(1);
            expect(storage.destroyed).toHaveLength(1);
            expect(storage.destroyed[0].publicId.startsWith('products/')).toBe(true);
        });
    });

    describe('register', () => {
        const body = (overrides: object = {}) =>
            RegisterMediaSchema.parse({
                body: {
                    folder: 'banners',
                    secureUrl: 'https://res.cloudinary.com/tienda/video/upload/banners/abc.mp4',
                    publicId: 'banners/abc',
                    format: 'mp4',
                    bytes: 1000,
                    ...overrides,
                },
            }).body;

        it('registra un archivo de nuestra cuenta (video por defecto)', async () => {
            const media = await service.register(body());
            expect(media).toMatchObject({ resourceType: 'video', folder: 'banners' });
        });

        it('rechaza una URL de otra cuenta (400)', async () => {
            const error = await service
                .register(body({ secureUrl: 'https://res.cloudinary.com/otra-cuenta/video/upload/banners/abc.mp4' }))
                .catch((e) => e);
            expect(error).toBeInstanceOf(AppError);
            expect(error.statusCode).toBe(400);
        });

        it('el schema exige que el publicId pertenezca a la carpeta', () => {
            const result = RegisterMediaSchema.safeParse({
                body: { folder: 'banners', secureUrl: 'https://res.cloudinary.com/tienda/x', publicId: 'products/abc', format: 'mp4', bytes: 1 },
            });
            expect(result.success).toBe(false);
        });
    });

    it('createUploadSignature genera un publicId dentro de la carpeta', () => {
        const signed = service.createUploadSignature('collections');
        expect(signed.publicId).toMatch(/^collections\/[0-9a-f-]{36}$/);
    });

    it('delete borra en Cloudinary y luego el registro', async () => {
        const media = await service.register(
            RegisterMediaSchema.parse({
                body: { folder: 'general', secureUrl: 'https://res.cloudinary.com/tienda/image/upload/general/x.webp', publicId: 'general/x', format: 'webp', bytes: 1, resourceType: 'image' },
            }).body
        );

        await service.delete(String(media._id));

        expect(storage.destroyed).toEqual([{ publicId: 'general/x', resourceType: 'image' }]);
        expect(repository.items).toHaveLength(0);
    });

    it('delete de un recurso inexistente responde 404', async () => {
        const error = await service.delete(new Types.ObjectId().toString()).catch((e) => e);
        expect(error.statusCode).toBe(404);
    });
});
