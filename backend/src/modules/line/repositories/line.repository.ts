// File: backend/src/modules/line/repositories/line.repository.ts
import Category from '../../../models/category.model';
import Product from '../../../models/product.model';
import Brand from '../../../models/brand.model';
import ProductLine, { IProductLine, ProductLineWithRefs } from '../../../models/line.model';
import { ILineRepository, LineData, LineFilters } from './line.repository.interface';

const BRAND_FIELDS = 'nombre slug logo';
const CATEGORY_FIELDS = 'nombre slug';

export class LineRepository implements ILineRepository {
    async findAll({ isActive, brandId }: LineFilters, limit: number): Promise<ProductLineWithRefs[]> {
        const query: Record<string, unknown> = {};
        if (isActive !== undefined) query.isActive = isActive;
        if (brandId) query.brand = brandId;

        return await ProductLine.find(query)
            .populate('brand', BRAND_FIELDS)
            .populate('category', CATEGORY_FIELDS)
            .sort({ nombre: 1 })
            .limit(limit)
            .lean<ProductLineWithRefs[]>();
    }

    async findActiveBySlug(slug: string): Promise<ProductLineWithRefs | null> {
        return await ProductLine.findOne({ slug, isActive: true })
            .populate('brand', BRAND_FIELDS)
            .populate('category', CATEGORY_FIELDS)
            .lean<ProductLineWithRefs>();
    }

    async findActiveByBrand(brandId: string): Promise<ProductLineWithRefs[]> {
        return await ProductLine.find({ brand: brandId, isActive: true })
            .populate('category', CATEGORY_FIELDS)
            .sort({ nombre: 1 })
            .lean<ProductLineWithRefs[]>();
    }

    async existsSlug(slug: string, excludeId?: string): Promise<boolean> {
        const found = await ProductLine.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) });
        return !!found;
    }

    async create(data: LineData): Promise<IProductLine> {
        const line = await ProductLine.create(data);
        return line.toObject<IProductLine>();
    }

    async update(id: string, data: Partial<LineData>): Promise<IProductLine | null> {
        return await ProductLine.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean<IProductLine>();
    }

    async delete(id: string): Promise<IProductLine | null> {
        return await ProductLine.findByIdAndDelete(id).lean<IProductLine>();
    }

    async brandExists(brandId: string): Promise<boolean> {
        return !!(await Brand.exists({ _id: brandId }));
    }

    async categoryExists(categoryId: string): Promise<boolean> {
        return !!(await Category.exists({ _id: categoryId, deletedAt: null }));
    }

    async isInUse(id: string): Promise<boolean> {
        return !!(await Product.exists({ line: id }));
    }
}
