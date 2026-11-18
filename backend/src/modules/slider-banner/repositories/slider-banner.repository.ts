// File: backend/src/modules/sliderbanner/repositories/sliderbanner.repository.ts
import { escapeRegex } from '../../../utils/regex';
import SliderBanner, { ISliderBanner } from '../../../models/slider-banner.model';
import { BannerData, BannerFilters, ISliderBannerRepository } from './slider-banner.repository.interface';

const DISPLAY_ORDER = { order: 1, createdAt: -1 } as const;

export class SliderBannerRepository implements ISliderBannerRepository {
    async findVisibleAt(at: Date, limit: number): Promise<ISliderBanner[]> {
        // { field: null } también coincide con documentos donde el campo no existe.
        return await SliderBanner.find({
            isActive: true,
            $and: [
                { $or: [{ 'schedule.startsAt': null }, { 'schedule.startsAt': { $lte: at } }] },
                { $or: [{ 'schedule.endsAt': null }, { 'schedule.endsAt': { $gte: at } }] },
            ],
        })
            .sort(DISPLAY_ORDER)
            .limit(limit)
            .lean<ISliderBanner[]>();
    }

    async findPaginated(
        { isActive, search }: BannerFilters,
        page: number,
        limit: number
    ): Promise<{ items: ISliderBanner[]; total: number }> {
        const query: Record<string, unknown> = {};
        if (isActive !== undefined) query.isActive = isActive;
        if (search) {
            const pattern = { $regex: escapeRegex(search), $options: 'i' };
            query.$or = [{ title: pattern }, { subtitle: pattern }, { description: pattern }];
        }

        const [items, total] = await Promise.all([
            SliderBanner.find(query)
                .sort(DISPLAY_ORDER)
                .skip((page - 1) * limit)
                .limit(limit)
                .lean<ISliderBanner[]>(),
            SliderBanner.countDocuments(query),
        ]);
        return { items, total };
    }

    async findById(id: string): Promise<ISliderBanner | null> {
        return await SliderBanner.findById(id).lean<ISliderBanner>();
    }

    async findMaxOrder(): Promise<number | null> {
        const last = await SliderBanner.findOne().sort({ order: -1 }).select('order').lean<{ order?: number }>();
        return last ? (last.order ?? 0) : null;
    }

    async create(data: BannerData): Promise<ISliderBanner> {
        const banner = await SliderBanner.create(data);
        return banner.toObject<ISliderBanner>();
    }

    async update(id: string, data: BannerData): Promise<ISliderBanner | null> {
        return await SliderBanner.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean<ISliderBanner>();
    }

    async toggleActive(id: string): Promise<ISliderBanner | null> {
        return await SliderBanner.findByIdAndUpdate(id, [{ $set: { isActive: { $not: '$isActive' } } }], {
            new: true,
        }).lean<ISliderBanner>();
    }

    async delete(id: string): Promise<boolean> {
        return !!(await SliderBanner.findByIdAndDelete(id));
    }

    async setOrders(items: { id: string; order: number }[]): Promise<void> {
        await SliderBanner.bulkWrite(
            items.map(({ id, order }) => ({
                updateOne: { filter: { _id: id }, update: { $set: { order } } },
            }))
        );
    }
}
