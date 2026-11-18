// File: backend/src/modules/page/repositories/page.repository.ts
import { IPage, Page } from '../../../models/page.model';
import { IPageRepository, PageData } from './page.repository.interface';

export class PageRepository implements IPageRepository {
    async findActiveBySlug(slug: string): Promise<IPage | null> {
        return await Page.findOne({ slug, isActive: true }).lean<IPage>();
    }

    async findPaginated(page: number, limit: number): Promise<{ items: IPage[]; total: number }> {
        const [items, total] = await Promise.all([
            Page.find()
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean<IPage[]>(),
            Page.countDocuments(),
        ]);
        return { items, total };
    }

    async findById(id: string): Promise<IPage | null> {
        return await Page.findById(id).lean<IPage>();
    }

    async existsSlug(slug: string, excludeId?: string): Promise<boolean> {
        return !!(await Page.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) }));
    }

    async create(data: PageData): Promise<IPage> {
        const page = await Page.create(data);
        return page.toObject<IPage>();
    }

    async update(id: string, data: Partial<PageData>): Promise<IPage | null> {
        return await Page.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean<IPage>();
    }

    async delete(id: string): Promise<IPage | null> {
        return await Page.findByIdAndDelete(id).lean<IPage>();
    }
}
