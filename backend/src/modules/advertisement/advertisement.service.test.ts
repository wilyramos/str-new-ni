// File: backend/src/modules/advertisement/advertisement.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { IAdvertisement } from '../../models/advertisement.model';
import { CreateAdSchema, UpdateAdSchema } from './advertisement.schema';
import { AdvertisementService } from './advertisement.service';
import { AdData, IAdvertisementRepository } from './repositories/advertisement.repository.interface';

class InMemoryAdRepository implements IAdvertisementRepository {
    ads: IAdvertisement[] = [];
    activeAt: Date | null = null;

    async findActiveAt(at: Date) {
        this.activeAt = at;
        return [];
    }

    async findPaginated() {
        return { items: this.ads, total: this.ads.length };
    }

    async findById(id: string) {
        return this.ads.find((a) => String(a._id) === id) ?? null;
    }

    async create(data: AdData) {
        const ad: IAdvertisement = { isActive: true, ...data, _id: new Types.ObjectId(), createdAt: new Date(), updatedAt: new Date() };
        this.ads.push(ad);
        return ad;
    }

    async update(id: string, data: Partial<AdData>) {
        const ad = await this.findById(id);
        if (!ad) return null;
        Object.assign(ad, data);
        return ad;
    }

    async delete(id: string) {
        const index = this.ads.findIndex((a) => String(a._id) === id);
        return index === -1 ? null : this.ads.splice(index, 1)[0];
    }
}

const statusOf = (promise: Promise<unknown>) =>
    promise.then(
        () => 'ok',
        (e) => (e instanceof AppError ? e.statusCode : e)
    );

const createBody = (body: object) => CreateAdSchema.parse({ body }).body;
const updateBody = (body: object) =>
    UpdateAdSchema.parse({ params: { id: new Types.ObjectId().toString() }, body }).body;

describe('AdvertisementService', () => {
    const now = new Date(2026, 4, 10, 12, 0, 0);
    let repository: InMemoryAdRepository;
    let service: AdvertisementService;

    beforeEach(() => {
        repository = new InMemoryAdRepository();
        service = new AdvertisementService(repository, () => now);
    });

    it('getActive consulta la vigencia en el instante actual', async () => {
        await service.getActive();
        expect(repository.activeAt).toEqual(now);
    });

    describe('create', () => {
        it('crea una barra superior sin imagen', async () => {
            const ad = await service.create(createBody({ title: 'Envío gratis' }));
            expect(ad).toMatchObject({ title: 'Envío gratis', layout: 'top_bar' });
        });

        it('un popup sin imagen se rechaza (400)', async () => {
            expect(await statusOf(service.create(createBody({ title: 'Popup', layout: 'modal_popup', imageUrl: '' })))).toBe(400);
        });

        it('la fecha de cierre debe ser posterior a la de inicio (400)', async () => {
            const body = createBody({ title: 'Promo', startDate: '2026-05-10', endDate: '2026-05-10' });
            expect(await statusOf(service.create(body))).toBe(400);
        });

        it('fechas vacías significan sin límite', async () => {
            const ad = await service.create(createBody({ title: 'Promo', startDate: '', endDate: null }));
            expect(ad.startDate).toBeNull();
            expect(ad.endDate).toBeNull();
        });
    });

    describe('update', () => {
        it('valida las fechas combinando lo enviado con lo guardado (400)', async () => {
            const { _id } = await service.create(createBody({ title: 'Promo', startDate: '2026-05-10' }));

            // Solo se envía el cierre, anterior al inicio ya guardado
            expect(await statusOf(service.update(String(_id), updateBody({ endDate: '2026-05-01' })))).toBe(400);
            expect(await statusOf(service.update(String(_id), updateBody({ endDate: '2026-06-01' })))).toBe('ok');
        });

        it('pasar a popup exige la imagen ya guardada o una nueva', async () => {
            const { _id } = await service.create(createBody({ title: 'Barra' }));

            expect(await statusOf(service.update(String(_id), updateBody({ layout: 'modal_popup' })))).toBe(400);
            expect(
                await statusOf(service.update(String(_id), updateBody({ layout: 'modal_popup', imageUrl: 'https://cdn.test/p.png' })))
            ).toBe('ok');
        });

        it('no se puede quitar la imagen de un popup (400)', async () => {
            const { _id } = await service.create(
                createBody({ title: 'Popup', layout: 'modal_popup', imageUrl: 'https://cdn.test/p.png' })
            );
            expect(await statusOf(service.update(String(_id), updateBody({ imageUrl: '' })))).toBe(400);
        });

        it('no cambia el formato si no se envía', async () => {
            const { _id } = await service.create(
                createBody({ title: 'Popup', layout: 'modal_popup', imageUrl: 'https://cdn.test/p.png' })
            );
            const updated = await service.update(String(_id), updateBody({ title: 'Popup nuevo' }));
            expect(updated.layout).toBe('modal_popup');
        });

        it('rechaza un aviso inexistente (404)', async () => {
            expect(await statusOf(service.update(new Types.ObjectId().toString(), updateBody({ title: 'X1' })))).toBe(404);
        });
    });

    it('delete rechaza un aviso inexistente (404)', async () => {
        expect(await statusOf(service.delete(new Types.ObjectId().toString()))).toBe(404);
    });
});
