// File: backend/src/modules/advertisement/advertisement.service.ts
// Avisos de la tienda (barra superior y popup) con programación por fechas.

import { AppError } from '../../utils/app-error';
import { AdLayoutType } from '../../models/advertisement.model';
import { CreateAdDto, GetAdsQuery, UpdateAdDto } from './advertisement.schema';
import { IAdvertisementRepository } from './repositories/advertisement.repository.interface';

interface AdRules {
    layout: AdLayoutType;
    imageUrl?: string;
    startDate?: Date | null;
    endDate?: Date | null;
}

export class AdvertisementService {
    constructor(
        private readonly adRepository: IAdvertisementRepository,
        private readonly now: () => Date = () => new Date()
    ) { }

    /** Avisos activos y vigentes en este momento, para la tienda. */
    async getActive() {
        return await this.adRepository.findActiveAt(this.now());
    }

    async getAll({ page, limit }: GetAdsQuery) {
        const { items, total } = await this.adRepository.findPaginated(page, limit);
        return { items, total, page, limit };
    }

    async getById(id: string) {
        const ad = await this.adRepository.findById(id);
        if (!ad) throw new AppError('El aviso publicitario solicitado no existe.', 404);
        return ad;
    }

    async create(data: CreateAdDto) {
        this.validate(data);
        return await this.adRepository.create(data);
    }

    async update(id: string, data: UpdateAdDto) {
        const current = await this.getById(id);

        // Las reglas se validan sobre el resultado final, no solo sobre los campos enviados.
        this.validate({
            layout: data.layout ?? current.layout,
            imageUrl: data.imageUrl !== undefined ? data.imageUrl : current.imageUrl,
            startDate: data.startDate !== undefined ? data.startDate : current.startDate,
            endDate: data.endDate !== undefined ? data.endDate : current.endDate,
        });

        const updated = await this.adRepository.update(id, data);
        if (!updated) throw new AppError('No se localizó el aviso publicitario para actualizarlo.', 404);
        return updated;
    }

    async delete(id: string) {
        const deleted = await this.adRepository.delete(id);
        if (!deleted) throw new AppError('No se encontró el aviso publicitario a eliminar.', 404);
        return deleted;
    }

    private validate({ layout, imageUrl, startDate, endDate }: AdRules) {
        if (layout === 'modal_popup' && !imageUrl) {
            throw new AppError('El formato Modal Emergente (Popup) requiere una imagen publicitaria.', 400);
        }
        if (startDate && endDate && startDate.getTime() >= endDate.getTime()) {
            throw new AppError('La fecha de cierre debe ser posterior a la fecha de inicio.', 400);
        }
    }
}
