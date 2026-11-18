// File: backend/src/modules/category/repositories/category.repository.ts
import CategoryModel, { ICategory } from '../category.model';
import AttributeModel from '../../attribute/attribute.model';
import ProductModel from '../../../models/product.model';
import { ICategoryRepository } from './category.repository.interface';
import mongoose from 'mongoose';

// Campos de atributo que se exponen dentro de una categoría
const ATTRIBUTE_SELECT = 'key label type isFilterable isVariant icon values';

const withAttributes = <T extends { populate: (...args: any[]) => T }>(query: T): T =>
    query.populate('attributeIds', ATTRIBUTE_SELECT);

export class CategoryRepository implements ICategoryRepository {
    async create(data: Partial<ICategory>): Promise<ICategory> {
        const doc = await CategoryModel.create(data);
        // Se devuelve poblada, igual que las lecturas, para que el contrato sea el mismo
        return (await this.findById(doc._id.toString())) as ICategory;
    }

    async findById(id: string): Promise<ICategory | null> {
        return await withAttributes(CategoryModel.findOne({ _id: id, deletedAt: null })).lean();
    }

    /** Solo el padre, para recorrer la jerarquía sin poblar nada. */
    async findParentIdOf(id: string): Promise<{ exists: boolean; parent: string | null }> {
        const doc = await CategoryModel.findOne({ _id: id, deletedAt: null }).select('parent').lean();
        if (!doc) return { exists: false, parent: null };
        return { exists: true, parent: doc.parent ? doc.parent.toString() : null };
    }

    /** Mapa ligero de todas las categorías activas: id → padre. Para validar la jerarquía completa. */
    async findAllParentMap(): Promise<Map<string, string | null>> {
        const docs = await CategoryModel.find({ deletedAt: null }).select('parent').lean();
        return new Map(docs.map((d) => [d._id.toString(), d.parent ? d.parent.toString() : null]));
    }

    async countActiveAttributes(ids: string[]): Promise<number> {
        if (ids.length === 0) return 0;
        return await AttributeModel.countDocuments({ _id: { $in: ids }, deletedAt: null });
    }

    async findBySlug(slug: string): Promise<ICategory | null> {
        return await withAttributes(CategoryModel.findOne({ slug, deletedAt: null })).lean();
    }

    async findByNameOrSlug(name: string, slug: string): Promise<ICategory | null> {
        return await CategoryModel.findOne({
            $or: [{ nombre: name }, { slug }],
            deletedAt: null,
        }).lean();
    }

    async findAll(filter: Record<string, unknown> = {}): Promise<ICategory[]> {
        return await withAttributes(CategoryModel.find({ ...filter, deletedAt: null }))
            .sort({ order: 1, createdAt: 1 })
            .lean();
    }

    async findPublished(filter: Record<string, unknown>, populateParent: boolean): Promise<ICategory[]> {
        const query = CategoryModel.find({ ...filter, deletedAt: null }).sort({ order: 1, createdAt: -1 });
        if (populateParent) query.populate('parent', '_id nombre slug');
        withAttributes(query);
        return await query
            .select('_id nombre slug descripcion parent attributeIds image order isActive createdAt updatedAt')
            .lean();
    }

    async findByParentId(parentId: string): Promise<ICategory[]> {
        return await CategoryModel.find({ parent: parentId, deletedAt: null }).lean();
    }

    async findActiveChildrenForCategories(ids: string[]): Promise<ICategory[]> {
        const objectIds = ids.map((id) => new mongoose.Types.ObjectId(id));
        return await CategoryModel.find({
            parent: { $in: objectIds },
            deletedAt: null,
        }).lean();
    }

    async update(id: string, data: Partial<ICategory>): Promise<ICategory | null> {
        await CategoryModel.updateOne({ _id: id, deletedAt: null }, data);
        return this.findById(id);
    }

    async updateOrderBatch(items: { id: string; order: number; parent?: string | null }[]): Promise<void> {
        const bulkOps = items.map((item) => {
            const $set: Record<string, unknown> = { order: item.order };
            // Solo se toca el padre si el item lo trae (undefined = no cambiar)
            if (item.parent !== undefined) {
                $set.parent = item.parent ? new mongoose.Types.ObjectId(item.parent) : null;
            }
            return { updateOne: { filter: { _id: item.id, deletedAt: null }, update: { $set } } };
        });
        await CategoryModel.bulkWrite(bulkOps);
    }

    async bulkUpdateStatus(ids: string[], isActive: boolean): Promise<number> {
        const result = await CategoryModel.updateMany(
            { _id: { $in: ids }, deletedAt: null },
            { $set: { isActive } }
        );
        return result.modifiedCount;
    }

    async softDelete(id: string): Promise<ICategory | null> {
        return await CategoryModel.findOneAndUpdate(
            { _id: id, deletedAt: null },
            { $set: { deletedAt: new Date(), isActive: false } },
            { new: true }
        ).lean();
    }

    async bulkSoftDelete(ids: string[]): Promise<number> {
        const result = await CategoryModel.updateMany(
            { _id: { $in: ids }, deletedAt: null },
            { $set: { deletedAt: new Date(), isActive: false } }
        );
        return result.modifiedCount;
    }

    async countProductsByCategoryIds(categoryIds: string[]): Promise<number> {
        const objectIds = categoryIds.map((id) => new mongoose.Types.ObjectId(id));
        return await ProductModel.countDocuments({
            categoria: { $in: objectIds },
            deletedAt: null,
        });
    }
}
