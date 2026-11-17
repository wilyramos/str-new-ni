import { FilterQuery } from 'mongoose';
import ProductModel, { IProduct } from '../../../models/Product';
import BrandModel from '../../brand/brand.model';
import { IProductRepository, PaginatedProducts } from './product.repository.interface';

export class ProductRepository implements IProductRepository {
    async searchForAdmin(term: string, limit: number): Promise<Partial<IProduct>[]> {
        const regex = new RegExp(term, 'i');

        return await ProductModel.find({
            $or: [
                { nombre: regex },
                { productId: regex },
                { sku: regex },
                { barcode: regex },
                { 'variants.sku': regex },
                { 'variants.barcode': regex },
                { 'variants.nombre': regex }
            ]
        })
            .select('_id productId nombre slug sku precio stock isActive imagenes variants')
            .limit(limit)
            .lean();
    }

    // NUEVO MÉTODO
    async findById(id: string): Promise<IProduct | null> {
        return await ProductModel.findById(id)
            .populate('categoria brand line') // Opcional: Para cargar relaciones si las usas
            .lean();
    }

    async findPaginated(filter: FilterQuery<IProduct>, page: number, limit: number): Promise<PaginatedProducts> {
        const [products, total] = await Promise.all([
            ProductModel.find(filter)
                .skip((page - 1) * limit)
                .limit(limit)
                .sort({ createdAt: -1 })
                .populate('brand', 'nombre slug')
                .lean(),
            ProductModel.countDocuments(filter),
        ]);
        return { products, total };
    }

    async findBySlugDetailed(slug: string): Promise<IProduct | null> {
        return await ProductModel.findOne({ slug })
            .populate('categoria', 'nombre slug attributes')
            .populate('brand', 'nombre slug')
            .populate('line', 'nombre slug')
            .populate('complementarios', 'nombre precio imagenes slug')
            .lean();
    }

    async findBrandIdBySlug(slug: string): Promise<string | null> {
        const brand = await BrandModel.findOne({ slug }).select('_id').lean();
        return brand ? String(brand._id) : null;
    }

    async findAllSlugs(): Promise<{ slug: string; updatedAt?: Date }[]> {
        return await ProductModel.find().select('slug updatedAt').lean();
    }
}
