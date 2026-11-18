// File: backend/src/modules/attribute/repositories/attribute.repository.ts
import AttributeModel, { IAttribute } from '../attribute.model';
import CategoryModel from '../../category/category.model';
import { IAttributeRepository } from './attribute.repository.interface';

export class AttributeRepository implements IAttributeRepository {
    async create(data: Partial<IAttribute>): Promise<IAttribute> {
        return await AttributeModel.create(data);
    }

    async findById(id: string): Promise<IAttribute | null> {
        return await AttributeModel.findOne({ _id: id, deletedAt: null }).lean();
    }

    async findByKey(key: string): Promise<IAttribute | null> {
        return await AttributeModel.findOne({ key, deletedAt: null }).lean();
    }

    async findActive(filter: Record<string, unknown> = {}): Promise<IAttribute[]> {
        return await AttributeModel.find({ ...filter, deletedAt: null }).sort({ label: 1 }).lean();
    }

    async findActiveByIds(ids: string[]): Promise<IAttribute[]> {
        return await AttributeModel.find({ _id: { $in: ids }, deletedAt: null }).lean();
    }

    async update(id: string, data: Partial<IAttribute>): Promise<IAttribute | null> {
        return await AttributeModel.findOneAndUpdate({ _id: id, deletedAt: null }, data, { new: true }).lean();
    }

    async softDelete(id: string): Promise<IAttribute | null> {
        return await AttributeModel.findOneAndUpdate(
            { _id: id, deletedAt: null },
            { $set: { deletedAt: new Date() } },
            { new: true }
        ).lean();
    }

    async countActiveCategoriesUsing(id: string): Promise<number> {
        return await CategoryModel.countDocuments({ attributeIds: id, deletedAt: null });
    }
}
