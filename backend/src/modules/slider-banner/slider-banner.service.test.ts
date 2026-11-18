// File: backend/src/modules/sliderbanner/sliderbanner.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { ISliderBanner } from '../../models/slider-banner.model';
import { CreateBannerSchema, UpdateBannerSchema } from './slider-banner.schema';
import { MAX_VISIBLE_BANNERS, SliderBannerService } from './slider-banner.service';
import { BannerData, ISliderBannerRepository } from './repositories/slider-banner.repository.interface';

class InMemoryBannerRepository implements ISliderBannerRepository {
    banners: ISliderBanner[] = [];
    visibleQuery: { at: Date; limit: number } | null = null;

    async findVisibleAt(at: Date, limit: number) {
        this.visibleQuery = { at, limit };
        return [];
    }

    async findPaginated() {
        return { items: this.banners, total: this.banners.length };
    }

    async findById(id: string) {
        return this.banners.find((b) => String(b._id) === id) ?? null;
    }

    async findMaxOrder() {
        return this.banners.length ? Math.max(...this.banners.map((b) => b.order)) : null;
    }

    async create(data: BannerData) {
        const banner: ISliderBanner = {
            isActive: true,
            order: 0,
            design: { layout: 'default' },
            ...data,
            _id: new Types.ObjectId(),
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.banners.push(banner);
        return banner;
    }

    async update(id: string, data: BannerData) {
        const banner = await this.findById(id);
        if (!banner) return null;
        Object.assign(banner, data);
        return banner;
    }

    async toggleActive(id: string) {
        const banner = await this.findById(id);
        if (!banner) return null;
        banner.isActive = !banner.isActive;
        return banner;
    }

    async delete(id: string) {
        const index = this.banners.findIndex((b) => String(b._id) === id);
        if (index === -1) return false;
        this.banners.splice(index, 1);
        return true;
    }

    async setOrders(items: { id: string; order: number }[]) {
        for (const { id, order } of items) {
            const banner = await this.findById(id);
            if (banner) banner.order = order;
        }
    }
}

const statusOf = (promise: Promise<unknown>) =>
    promise.then(
        () => 'ok',
        (e) => (e instanceof AppError ? e.statusCode : e)
    );

const createBody = (body: object) => CreateBannerSchema.parse({ body }).body;
const updateBody = (body: object) =>
    UpdateBannerSchema.parse({ params: { id: new Types.ObjectId().toString() }, body }).body;

describe('SliderBannerService', () => {
    const now = new Date(2026, 6, 1, 9, 0, 0);
    let repository: InMemoryBannerRepository;
    let service: SliderBannerService;

    beforeEach(() => {
        repository = new InMemoryBannerRepository();
        service = new SliderBannerService(repository, () => now);
    });

    it('getVisible consulta en el instante actual con el máximo permitido', async () => {
        await service.getVisible();
        expect(repository.visibleQuery).toEqual({ at: now, limit: MAX_VISIBLE_BANNERS });
    });

    describe('create', () => {
        it('sin orden explícito queda al final', async () => {
            await service.create(createBody({ title: 'A', order: 4 }));
            const banner = await service.create(createBody({ title: 'B' }));
            expect(banner.order).toBe(5);
        });

        it('el primer banner recibe orden 1', async () => {
            expect((await service.create(createBody({ title: 'A' }))).order).toBe(1);
        });

        it('los textos vacíos del formulario no se guardan', async () => {
            const banner = await service.create(createBody({ title: 'A', subtitle: '', destUrl: '' }));
            expect(banner.subtitle).toBeUndefined();
            expect(banner.destUrl).toBeUndefined();
        });

        it.each([
            ['precio de comparación menor o igual', { price: { current: 100, compare: 100 } }],
            ['programación invertida', { schedule: { startsAt: '2026-07-10', endsAt: '2026-07-01' } }],
            ['imagen móvil sin principal', { media: { mobileImageUrl: 'https://cdn.test/m.jpg' } }],
            ['cuenta regresiva en el pasado', { countdown: { endsAt: '2026-06-30' } }],
        ])('rechaza %s (400)', async (_name, extra) => {
            expect(await statusOf(service.create(createBody({ title: 'A', ...extra })))).toBe(400);
        });
    });

    describe('update', () => {
        it('valida contra lo guardado cuando no se envía el objeto', async () => {
            const { _id } = await service.create(createBody({ title: 'A', price: { current: 50, compare: 80 } }));

            // Cambiar solo el título no revalida mal el precio guardado
            expect(await statusOf(service.update(String(_id), updateBody({ title: 'B' })))).toBe('ok');
            // Un precio nuevo inválido se rechaza
            expect(await statusOf(service.update(String(_id), updateBody({ price: { current: 90, compare: 80 } })))).toBe(400);
        });

        it('una cuenta regresiva pasada se permite al editar', async () => {
            const { _id } = await service.create(createBody({ title: 'A' }));
            expect(await statusOf(service.update(String(_id), updateBody({ countdown: { endsAt: '2026-01-01' } })))).toBe('ok');
        });

        it('rechaza un banner inexistente (404)', async () => {
            expect(await statusOf(service.update(new Types.ObjectId().toString(), updateBody({ title: 'X' })))).toBe(404);
        });
    });

    it('toggleActive invierte el estado', async () => {
        const { _id } = await service.create(createBody({ title: 'A' }));
        expect((await service.toggleActive(String(_id))).isActive).toBe(false);
        expect((await service.toggleActive(String(_id))).isActive).toBe(true);
    });

    it('reorder aplica el nuevo orden', async () => {
        const a = await service.create(createBody({ title: 'A' }));
        const b = await service.create(createBody({ title: 'B' }));

        await service.reorder([{ id: String(a._id), order: 2 }, { id: String(b._id), order: 1 }]);

        expect([a.order, b.order]).toEqual([2, 1]);
    });

    it('delete rechaza un banner inexistente (404)', async () => {
        expect(await statusOf(service.delete(new Types.ObjectId().toString()))).toBe(404);
    });
});
