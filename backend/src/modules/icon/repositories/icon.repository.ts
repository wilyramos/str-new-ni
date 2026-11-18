// File: backend/src/modules/icon/repositories/icon.repository.ts
import { Media } from '../../../models/media.model';
import Icon, { IIcon } from '../../../models/icon.model';
import { IconData, IIconRepository } from './icon.repository.interface';

const notDeleted = { deletedAt: null };

export class IconRepository implements IIconRepository {
    async findAll(includeInactive: boolean): Promise<IIcon[]> {
        return await Icon.find({ ...notDeleted, ...(includeInactive ? {} : { isActive: true }) })
            .sort({ grupo: 1, order: 1, nombre: 1 })
            .lean<IIcon[]>();
    }

    async findById(id: string): Promise<IIcon | null> {
        return await Icon.findOne({ _id: id, ...notDeleted }).lean<IIcon>();
    }

    async existsKey(key: string, excludeId?: string): Promise<boolean> {
        return !!(await Icon.exists({ key, ...notDeleted, ...(excludeId ? { _id: { $ne: excludeId } } : {}) }));
    }

    async create(data: IconData): Promise<IIcon> {
        const icon = await Icon.create(data);
        return icon.toObject<IIcon>();
    }

    async update(id: string, data: Partial<IconData>): Promise<IIcon | null> {
        return await Icon.findOneAndUpdate({ _id: id, ...notDeleted }, { $set: data }, { new: true, runValidators: true }).lean<IIcon>();
    }

    async softDelete(id: string): Promise<IIcon | null> {
        return await Icon.findOneAndUpdate(
            { _id: id, ...notDeleted },
            { $set: { deletedAt: new Date(), isActive: false } },
            { new: true }
        ).lean<IIcon>();
    }

    async findMediaUrl(mediaId: string): Promise<string | null> {
        const media = await Media.findById(mediaId).select('secureUrl').lean<{ secureUrl: string }>();
        return media?.secureUrl ?? null;
    }
}
