// File: backend/src/modules/sliderbanner/sliderbanner.service.ts
// Banners del carrusel: programación por fechas, orden manual y reglas de contenido.

import { AppError } from '../../utils/app-error';
import { ISliderBanner } from '../../models/slider-banner.model';
import { CreateBannerDto, GetBannersQuery, ReorderItem, UpdateBannerDto } from './slider-banner.schema';
import { BannerData, ISliderBannerRepository } from './repositories/slider-banner.repository.interface';

/** Máximo de banners que se muestran en la tienda. */
export const MAX_VISIBLE_BANNERS = 20;

type BannerRules = Pick<BannerData, 'price' | 'schedule' | 'media'>;

export class SliderBannerService {
    constructor(
        private readonly bannerRepository: ISliderBannerRepository,
        private readonly now: () => Date = () => new Date()
    ) { }

    async getVisible() {
        return await this.bannerRepository.findVisibleAt(this.now(), MAX_VISIBLE_BANNERS);
    }

    async getAll({ page, limit, isActive, search }: GetBannersQuery) {
        const { items, total } = await this.bannerRepository.findPaginated({ isActive, search }, page, limit);
        return { items, total, page, limit };
    }

    async getById(id: string) {
        const banner = await this.bannerRepository.findById(id);
        if (!banner) throw new AppError('Banner no encontrado', 404);
        return banner;
    }

    async create(data: CreateBannerDto) {
        this.validate(data);

        if (data.countdown?.endsAt && data.countdown.endsAt <= this.now()) {
            throw new AppError('La fecha del countdown debe ser futura', 400);
        }

        // Sin orden explícito, el banner nuevo va al final.
        const order = data.order ?? ((await this.bannerRepository.findMaxOrder()) ?? 0) + 1;

        return await this.bannerRepository.create({ ...data, order });
    }

    async update(id: string, data: UpdateBannerDto) {
        const current = await this.getById(id);

        // Los objetos anidados enviados reemplazan a los guardados; las reglas se validan sobre el resultado.
        this.validate(this.merge(current, data));

        const updated = await this.bannerRepository.update(id, data);
        if (!updated) throw new AppError('Banner no encontrado', 404);
        return updated;
    }

    async toggleActive(id: string) {
        const banner = await this.bannerRepository.toggleActive(id);
        if (!banner) throw new AppError('Banner no encontrado', 404);
        return banner;
    }

    async delete(id: string) {
        if (!(await this.bannerRepository.delete(id))) throw new AppError('Banner no encontrado', 404);
    }

    async reorder(items: ReorderItem[]) {
        await this.bannerRepository.setOrders(items);
    }

    private merge(current: ISliderBanner, data: UpdateBannerDto): BannerRules {
        return {
            price: data.price !== undefined ? data.price : current.price,
            schedule: data.schedule !== undefined ? data.schedule : current.schedule,
            media: data.media !== undefined ? data.media : current.media,
        };
    }

    private validate({ price, schedule, media }: BannerRules) {
        if (price?.current !== undefined && price?.compare !== undefined && price.compare <= price.current) {
            throw new AppError('El precio de comparación debe ser mayor al precio actual', 400);
        }
        if (schedule?.startsAt && schedule?.endsAt && schedule.endsAt <= schedule.startsAt) {
            throw new AppError('La fecha de fin debe ser posterior a la de inicio', 400);
        }
        if (media?.mobileImageUrl && !media?.imageUrl) {
            throw new AppError('Debes proporcionar una imagen principal si incluyes una móvil', 400);
        }
    }
}
