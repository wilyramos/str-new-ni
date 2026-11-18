// File: backend/src/modules/collection/repositories/collection.repository.ts
import { Types } from 'mongoose';
import Product from '../../../models/product.model';
import { escapeRegex } from '../../../utils/regex';
import Collection, { ICollection } from '../../../models/collection.model';
import {
    CollectionData,
    CollectionFilters,
    CollectionProduct,
    ICollectionRepository,
} from './collection.repository.interface';

const notDeleted = { deletedAt: null };
const excluding = (id?: string) => (id ? { _id: { $ne: id } } : {});
const visibleProductsOf = (collectionId: string) => ({
    collections: new Types.ObjectId(collectionId),
    isActive: true,
    deletedAt: null,
});

export class CollectionRepository implements ICollectionRepository {
    async findAll({ isActive, type, showInHomepage }: CollectionFilters): Promise<ICollection[]> {
        const query: Record<string, unknown> = { ...notDeleted };
        if (isActive !== undefined) query.isActive = isActive;
        if (type) query.type = type;
        if (showInHomepage !== undefined) query.showInHomepage = showInHomepage;

        return await Collection.find(query).sort({ order: 1 }).lean<ICollection[]>();
    }

    async findById(id: string): Promise<ICollection | null> {
        return await Collection.findOne({ _id: id, ...notDeleted }).lean<ICollection>();
    }

    async findActiveBySlug(slug: string): Promise<ICollection | null> {
        return await Collection.findOne({ slug, isActive: true, ...notDeleted }).lean<ICollection>();
    }

    async findHomepageAt(at: Date): Promise<ICollection[]> {
        return await Collection.find({
            isActive: true,
            showInHomepage: true,
            ...notDeleted,
            $and: [
                { $or: [{ startsAt: null }, { startsAt: { $lte: at } }] },
                { $or: [{ endsAt: null }, { endsAt: { $gte: at } }] },
            ],
        })
            .sort({ homepageOrder: 1 })
            .lean<ICollection[]>();
    }

    async findPromotionsAt(at: Date): Promise<ICollection[]> {
        return await Collection.find({
            type: 'promotion',
            isActive: true,
            ...notDeleted,
            startsAt: { $lte: at },
            endsAt: { $gte: at },
        })
            .sort({ order: 1 })
            .lean<ICollection[]>();
    }

    async findSlugsLike(base: string, excludeId?: string): Promise<string[]> {
        const found = await Collection.find({
            slug: { $regex: `^${escapeRegex(base)}(-\\d+)?$`, $options: 'i' },
            ...notDeleted,
            ...excluding(excludeId),
        })
            .select('slug')
            .lean<{ slug: string }[]>();
        return found.map((c) => c.slug);
    }

    async existsName(name: string, excludeId?: string): Promise<boolean> {
        return !!(await Collection.exists({ name, ...notDeleted, ...excluding(excludeId) }));
    }

    async create(data: Parameters<ICollectionRepository['create']>[0]): Promise<ICollection> {
        // isSystem nunca se crea desde la API
        const collection = await Collection.create({ ...data, isSystem: false });
        return collection.toObject<ICollection>();
    }

    async update(id: string, data: CollectionData): Promise<ICollection | null> {
        return await Collection.findOneAndUpdate({ _id: id, ...notDeleted }, { $set: data }, { new: true, runValidators: true }).lean<ICollection>();
    }

    async softDelete(id: string): Promise<ICollection | null> {
        return await Collection.findOneAndUpdate(
            { _id: id, isSystem: { $ne: true }, ...notDeleted },
            { $set: { deletedAt: new Date(), isActive: false } },
            { new: true }
        ).lean<ICollection>();
    }

    async setPositions(field: 'order' | 'homepageOrder', orderedIds: string[], onlyHomepage: boolean): Promise<void> {
        await Collection.bulkWrite(
            orderedIds.map((id, index) => ({
                updateOne: {
                    filter: { _id: id, ...notDeleted, ...(onlyHomepage ? { showInHomepage: true } : {}) },
                    update: { $set: { [field]: index + 1 } },
                },
            }))
        );
    }

    async findProducts(collectionId: string, skip: number, limit: number): Promise<{ products: CollectionProduct[]; total: number }> {
        const filter = visibleProductsOf(collectionId);
        const [products, total] = await Promise.all([
            Product.find(filter)
                .select('nombre precio precioComparativo imagenes slug categoria stock')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean<CollectionProduct[]>(),
            Product.countDocuments(filter),
        ]);
        return { products, total };
    }

    async findHomepageProducts(collectionId: string, limit: number): Promise<CollectionProduct[]> {
        return await Product.find(visibleProductsOf(collectionId))
            .sort({ updatedAt: -1 })
            .limit(limit)
            .select('nombre slug precio precioComparativo imagenes stock brand atributos')
            .populate('brand', 'nombre')
            .lean<CollectionProduct[]>();
    }

    async addProducts(collectionId: string, productIds: string[]): Promise<void> {
        await Product.updateMany(
            { _id: { $in: productIds }, deletedAt: null },
            { $addToSet: { collections: new Types.ObjectId(collectionId) } }
        );
    }

    async removeProduct(collectionId: string, productId: string): Promise<void> {
        await Product.updateOne({ _id: productId, deletedAt: null }, { $pull: { collections: new Types.ObjectId(collectionId) } });
    }
}
