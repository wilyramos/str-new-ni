// File: backend/src/modules/advertisement/repositories/advertisement.repository.ts
import { Advertisement, IAdvertisement } from '../../../models/advertisement.model';
import { AdData, IAdvertisementRepository } from './advertisement.repository.interface';

export class AdvertisementRepository implements IAdvertisementRepository {
    async findActiveAt(at: Date): Promise<IAdvertisement[]> {
        // { field: null } también coincide con documentos donde el campo no existe.
        return await Advertisement.find({
            isActive: true,
            $and: [
                { $or: [{ startDate: null }, { startDate: { $lte: at } }] },
                { $or: [{ endDate: null }, { endDate: { $gte: at } }] },
            ],
        })
            .sort({ createdAt: -1 })
            .lean<IAdvertisement[]>();
    }

    async findPaginated(page: number, limit: number): Promise<{ items: IAdvertisement[]; total: number }> {
        const [items, total] = await Promise.all([
            Advertisement.find()
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean<IAdvertisement[]>(),
            Advertisement.countDocuments(),
        ]);
        return { items, total };
    }

    async findById(id: string): Promise<IAdvertisement | null> {
        return await Advertisement.findById(id).lean<IAdvertisement>();
    }

    async create(data: AdData): Promise<IAdvertisement> {
        const ad = await Advertisement.create(data);
        return ad.toObject<IAdvertisement>();
    }

    async update(id: string, data: Partial<AdData>): Promise<IAdvertisement | null> {
        return await Advertisement.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean<IAdvertisement>();
    }

    async delete(id: string): Promise<IAdvertisement | null> {
        return await Advertisement.findByIdAndDelete(id).lean<IAdvertisement>();
    }
}
