// File: backend/src/modules/icon/icon.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { IIcon } from '../../models/icon.model';
import { CreateIconSchema } from './icon.schema';
import { IconService } from './icon.service';
import { IconData, IIconRepository } from './repositories/icon.repository.interface';

class InMemoryIconRepository implements IIconRepository {
    icons: IIcon[] = [];
    media = new Map<string, string>();

    private alive() {
        return this.icons.filter((i) => i.deletedAt === null);
    }

    async findAll(includeInactive: boolean) {
        return this.alive().filter((i) => includeInactive || i.isActive);
    }

    async findById(id: string) {
        return this.alive().find((i) => String(i._id) === id) ?? null;
    }

    async existsKey(key: string, excludeId?: string) {
        return this.alive().some((i) => i.key === key && String(i._id) !== excludeId);
    }

    async create(data: IconData) {
        const icon: IIcon = {
            grupo: 'general',
            order: 0,
            isActive: true,
            ...data,
            _id: new Types.ObjectId(),
            mediaId: new Types.ObjectId(data.mediaId),
            deletedAt: null,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.icons.push(icon);
        return icon;
    }

    async update(id: string, data: Partial<IconData>) {
        const icon = await this.findById(id);
        if (!icon) return null;
        Object.assign(icon, { ...data, ...(data.mediaId ? { mediaId: new Types.ObjectId(data.mediaId) } : {}) });
        return icon;
    }

    async softDelete(id: string) {
        const icon = await this.findById(id);
        if (!icon) return null;
        Object.assign(icon, { deletedAt: new Date(), isActive: false });
        return icon;
    }

    async findMediaUrl(mediaId: string) {
        return this.media.get(mediaId) ?? null;
    }
}

const statusOf = (promise: Promise<unknown>) =>
    promise.then(
        () => 'ok',
        (e) => (e instanceof AppError ? e.statusCode : e)
    );

describe('IconService', () => {
    const mediaA = new Types.ObjectId().toString();
    const mediaB = new Types.ObjectId().toString();

    let repository: InMemoryIconRepository;
    let service: IconService;

    const input = (body: object) => CreateIconSchema.parse({ body }).body;

    beforeEach(() => {
        repository = new InMemoryIconRepository();
        repository.media.set(mediaA, 'https://cdn.test/a.svg');
        repository.media.set(mediaB, 'https://cdn.test/b.svg');
        service = new IconService(repository);
    });

    it('create normaliza la clave y copia la URL del medio', async () => {
        const icon = await service.create(input({ key: '  Garantia ', nombre: 'Garantía', mediaId: mediaA }));
        expect(icon).toMatchObject({ key: 'garantia', iconUrl: 'https://cdn.test/a.svg' });
    });

    it('rechaza una clave repetida aunque cambien las mayúsculas (409)', async () => {
        await service.create(input({ key: 'envio', nombre: 'Envío', mediaId: mediaA }));
        expect(await statusOf(service.create(input({ key: 'ENVIO', nombre: 'Otro', mediaId: mediaA })))).toBe(409);
    });

    it('una clave eliminada se puede reutilizar', async () => {
        const { _id } = await service.create(input({ key: 'envio', nombre: 'Envío', mediaId: mediaA }));
        await service.delete(String(_id));
        expect(await statusOf(service.create(input({ key: 'envio', nombre: 'Envío 2', mediaId: mediaA })))).toBe('ok');
    });

    it('rechaza un medio inexistente (404)', async () => {
        const missing = new Types.ObjectId().toString();
        expect(await statusOf(service.create(input({ key: 'x', nombre: 'X', mediaId: missing })))).toBe(404);
    });

    it('update: cambiar el medio actualiza la URL y conservar la clave propia no choca', async () => {
        const { _id } = await service.create(input({ key: 'envio', nombre: 'Envío', mediaId: mediaA }));

        const updated = await service.update(String(_id), { key: 'envio', mediaId: mediaB });

        expect(updated.iconUrl).toBe('https://cdn.test/b.svg');
    });

    it('update rechaza tomar la clave de otro ícono (409)', async () => {
        await service.create(input({ key: 'envio', nombre: 'Envío', mediaId: mediaA }));
        const { _id } = await service.create(input({ key: 'garantia', nombre: 'Garantía', mediaId: mediaA }));
        expect(await statusOf(service.update(String(_id), { key: 'envio' }))).toBe(409);
    });

    it('list oculta inactivos salvo que se pidan', async () => {
        await service.create(input({ key: 'a', nombre: 'A', mediaId: mediaA }));
        await service.create(input({ key: 'b', nombre: 'B', mediaId: mediaA, isActive: false }));

        expect(await service.list(false)).toHaveLength(1);
        expect(await service.list(true)).toHaveLength(2);
    });

    it('delete de un ícono ya eliminado responde 404', async () => {
        const { _id } = await service.create(input({ key: 'a', nombre: 'A', mediaId: mediaA }));
        await service.delete(String(_id));
        expect(await statusOf(service.delete(String(_id)))).toBe(404);
    });
});
