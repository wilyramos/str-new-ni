// File: backend/src/modules/section/repositories/section.repository.ts
import { ISection, Section } from '../../../models/section.model';
import { ISectionRepository, NewSection, SectionChanges, SectionWithProducts } from './section.repository.interface';

const PRODUCT_POPULATE = { path: 'blocks.productId', select: 'nombre precio imagenes slug stock' };

export class SectionRepository implements ISectionRepository {
    async findActive(): Promise<SectionWithProducts[]> {
        return await Section.find({ isActive: true })
            .sort({ order: 1 })
            .populate(PRODUCT_POPULATE)
            .lean<SectionWithProducts[]>();
    }

    async findPaginated(page: number, limit: number): Promise<{ items: SectionWithProducts[]; total: number }> {
        const [items, total] = await Promise.all([
            Section.find()
                .sort({ order: 1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .populate(PRODUCT_POPULATE)
                .lean<SectionWithProducts[]>(),
            Section.countDocuments(),
        ]);
        return { items, total };
    }

    async findById(id: string): Promise<SectionWithProducts | null> {
        return await Section.findById(id).populate(PRODUCT_POPULATE).lean<SectionWithProducts>();
    }

    async findActiveBySlug(slug: string): Promise<SectionWithProducts | null> {
        return await Section.findOne({ slug, isActive: true }).populate(PRODUCT_POPULATE).lean<SectionWithProducts>();
    }

    async existsSlug(slug: string, excludeId?: string): Promise<boolean> {
        return !!(await Section.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) }));
    }

    async create(data: NewSection): Promise<ISection> {
        const section = await Section.create(data);
        return section.toObject<ISection>();
    }

    async update(id: string, { set, unset }: SectionChanges): Promise<SectionWithProducts | null> {
        const update: Record<string, unknown> = {};
        if (Object.keys(set).length) update.$set = set;
        if (unset.length) update.$unset = Object.fromEntries(unset.map((field) => [field, '']));

        return await Section.findByIdAndUpdate(id, update, { new: true, runValidators: true })
            .populate(PRODUCT_POPULATE)
            .lean<SectionWithProducts>();
    }

    async delete(id: string): Promise<boolean> {
        return !!(await Section.findByIdAndDelete(id));
    }

    async setOrders(items: { id: string; order: number }[]): Promise<void> {
        await Section.bulkWrite(
            items.map(({ id, order }) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } }))
        );
    }
}
