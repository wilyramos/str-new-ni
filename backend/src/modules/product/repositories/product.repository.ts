import { FilterQuery, Types } from 'mongoose';
import ProductModel, { IProduct } from '../../../models/product.model';
import BrandModel from '../../../models/brand.model';
import CategoryModel from '../../category/category.model';
import LineModel from '../../../models/line.model';
import CollectionModel from '../../../models/collection.model';
import { CatalogContext, CollectionDoc, ContextDoc, IProductRepository, PaginatedProducts, RelatedBase } from './product.repository.interface';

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
            .populate({
                path: 'categoria',
                select: 'nombre slug attributeIds',
                populate: { path: 'attributeIds', select: 'key label type isFilterable isVariant icon values' },
            })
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

    async searchList(q: string, limit: number): Promise<unknown[]> {
        const regex = new RegExp(escapeRegex(q), 'i');
        return await ProductModel.find({
            $or: [
                { nombre: regex },
                { descripcion: regex },
                { sku: regex },
                { barcode: regex },
            ]
        })
            .populate('brand', 'nombre slug')
            .limit(limit)
            .lean();
    }

    async searchPaginated(q: string, page: number, limit: number): Promise<PaginatedProducts> {
        const regex = new RegExp(escapeRegex(q), 'i');
        const filter: FilterQuery<IProduct> = {
            $or: [{ nombre: regex }, { descripcion: regex }],
        };
        const [products, total] = await Promise.all([
            ProductModel.find(filter)
                .skip((page - 1) * limit)
                .limit(limit)
                .populate('categoria', 'nombre slug')
                .populate('brand', 'nombre slug')
                .populate('line', 'nombre slug')
                .lean(),
            ProductModel.countDocuments(filter),
        ]);
        return { products, total };
    }

    async aggregate(pipeline: any[]): Promise<any[]> {
        return await ProductModel.aggregate(pipeline);
    }

    // Detalle para administración: incluye el costo (campo oculto por defecto)
    async findByIdAdmin(id: string): Promise<any | null> {
        return await ProductModel.findById(id)
            .select('+costo')
            .populate('categoria', 'nombre slug')
            .populate('brand', 'nombre slug')
            .populate('line', 'nombre slug')
            .lean();
    }

    async categoryIsActive(id: string | undefined): Promise<boolean> {
        if (!id || !Types.ObjectId.isValid(id)) return false;
        return !!(await CategoryModel.exists({ _id: id, deletedAt: null }));
    }

    async findSystemCollectionIds(): Promise<string[]> {
        const collections = await CollectionModel.find({ isSystem: true, deletedAt: null }).select('_id').lean();
        return collections.map((c) => String(c._id));
    }

    // Documento hidratado (para modificar y guardar con validaciones del esquema)
    async findProductDoc(id: string): Promise<any | null> {
        return await ProductModel.findById(id);
    }

    // Agrega imágenes sin duplicar y devuelve el documento actualizado (o null si no existe)
    async addImagesToSet(id: string, urls: string[]): Promise<any | null> {
        return await ProductModel.findByIdAndUpdate(
            id,
            { $addToSet: { imagenes: { $each: urls } } },
            { new: true }
        );
    }

    async saveProductDoc(doc: any): Promise<void> {
        await doc.save();
    }

    async insertProduct(data: Record<string, unknown>): Promise<void> {
        await new ProductModel(data).save();
    }

    async findAdminPage(filter: FilterQuery<IProduct>, sort: Record<string, 1 | -1>, page: number, limit: number): Promise<PaginatedProducts> {
        const [products, total] = await Promise.all([
            ProductModel.find(filter)
                .skip((page - 1) * limit)
                .limit(limit)
                .sort(sort)
                .populate('brand', 'nombre slug')
                .populate('line', 'nombre slug'),
            ProductModel.countDocuments(filter),
        ]);
        return { products, total };
    }

    // ── POS, código de barras, lote y búsqueda de personal (antes en /products/v2) ──

    async findPosProducts(query: string): Promise<any[]> {
        const filter: FilterQuery<IProduct> = { isActive: true };
        if (query) {
            filter.$or = [
                { nombre: { $regex: escapeRegex(query), $options: 'i' } },
                { barcode: query },
                { sku: query },
                { 'variants.barcode': query },
                { 'variants.sku': query },
            ];
        }
        return await ProductModel.find(filter)
            .populate('categoria', 'nombre')
            .populate('brand', 'nombre')
            .limit(25)
            .lean();
    }

    async findActiveByBarcode(code: string): Promise<any | null> {
        return await ProductModel.findOne({
            $or: [{ barcode: code }, { 'variants.barcode': code }],
            isActive: true,
        })
            .populate('categoria', 'nombre')
            .populate('brand', 'nombre')
            .lean();
    }

    async findManyByIds(ids: string[]): Promise<any[]> {
        return await ProductModel.find({ _id: { $in: ids } })
            .populate('categoria', 'nombre')
            .populate('brand', 'nombre')
            .lean();
    }

    // Proyecciones ligeras para otros dominios (descuentos)
    async findLightByIds(ids: string[]): Promise<any[]> {
        return await ProductModel.find({ _id: { $in: ids }, isActive: true })
            .select('nombre slug imagenes precio')
            .lean();
    }

    async findDiscountMetadata(id: string): Promise<any | null> {
        return await ProductModel.findById(id).select('categoria brand collections').lean();
    }

    async findBySearchText(query: string): Promise<any[]> {
        const filter: FilterQuery<IProduct> = {};
        if (query) {
            const rx = { $regex: escapeRegex(query), $options: 'i' };
            filter.$or = [
                { nombre: rx },
                { sku: rx },
                { barcode: rx },
                { slug: rx },
                { 'variants.sku': rx },
                { 'variants.barcode': rx },
            ];
        }
        return await ProductModel.find(filter)
            .populate('categoria', 'nombre')
            .populate('brand', 'nombre')
            .lean();
    }

    async deleteById(id: string): Promise<boolean> {
        const result = await ProductModel.deleteOne({ _id: id });
        return result.deletedCount > 0;
    }

    async setActiveById(id: string, isActive: boolean): Promise<boolean> {
        const result = await ProductModel.updateOne({ _id: id }, { $set: { isActive } });
        return result.matchedCount > 0;
    }

    async findRelatedBase(slug: string): Promise<RelatedBase | null> {
        const product = await ProductModel.findOne({ slug }).select('_id categoria brand line').lean();
        return product as unknown as RelatedBase | null;
    }

    async findSameLine(lineId: Types.ObjectId, excludeId: Types.ObjectId, limit: number): Promise<any[]> {
        return await ProductModel.find({ line: lineId, _id: { $ne: excludeId }, isActive: true })
            .limit(limit)
            .populate('brand', 'nombre slug')
            .populate('line', 'nombre slug')
            .lean();
    }

    async sampleByCategory(categoryId: Types.ObjectId, excludedIds: Types.ObjectId[], size: number): Promise<any[]> {
        return await ProductModel.aggregate([
            { $match: { categoria: categoryId, _id: { $nin: excludedIds }, isActive: true } },
            { $sample: { size } },
            { $lookup: { from: 'brands', localField: 'brand', foreignField: '_id', as: 'brand' } },
            { $unwind: { path: '$brand', preserveNullAndEmptyArrays: true } },
            { $lookup: { from: 'lines', localField: 'line', foreignField: '_id', as: 'line' } },
            { $unwind: { path: '$line', preserveNullAndEmptyArrays: true } },
            { $project: { __v: 0 } },
        ]);
    }

    async findSameBrand(brandId: Types.ObjectId, excludedIds: string[], limit: number): Promise<any[]> {
        return await ProductModel.find({ brand: brandId, _id: { $nin: excludedIds }, isActive: true })
            .limit(limit)
            .sort({ esDestacado: -1, createdAt: -1 })
            .populate('brand', 'nombre slug')
            .populate('line', 'nombre slug')
            .lean();
    }

    async findLineIdBySlug(slug: string): Promise<string | null> {
        const line = await LineModel.findOne({ slug }).select('_id').lean();
        return line ? String(line._id) : null;
    }

    async findActiveCollectionBySlug(slug: string): Promise<CollectionDoc | null> {
        const collection = await CollectionModel.findOne({ slug, isActive: true }).lean();
        if (!collection) return null;
        return {
            _id: collection._id as unknown as ContextDoc['_id'],
            name: collection.name,
            description: collection.description ?? null,
            image: collection.image ?? null,
            color: collection.color ?? null,
        };
    }

    // Identifica qué es cada slug (categoría, marca o línea). Si un slug coincide con
    // varias, gana el último de la lista (la URL /audio/audifonos filtra por "audifonos").
    async resolveContext(slugs: string[]): Promise<CatalogContext> {
        if (slugs.length === 0) return { category: null, brand: null, line: null };

        const [cats, brands, lines] = (await Promise.all([
            CategoryModel.find({ slug: { $in: slugs } }).select('_id slug nombre').lean(),
            BrandModel.find({ slug: { $in: slugs } }).select('_id slug nombre').lean(),
            LineModel.find({ slug: { $in: slugs } }).select('_id slug nombre').lean(),
        ])) as unknown as [ContextDoc[], ContextDoc[], ContextDoc[]];

        let category: ContextDoc | null = null;
        let brand: ContextDoc | null = null;
        let line: ContextDoc | null = null;

        for (const slug of slugs) {
            const c = cats.find((x) => x.slug === slug);
            const b = brands.find((x) => x.slug === slug);
            const l = lines.find((x) => x.slug === slug);
            if (c) category = c;
            else if (b) brand = b;
            else if (l) line = l;
        }

        return { category, brand, line };
    }

    async findCategoryIdBySlug(slug: string): Promise<string | null> {
        const category = await CategoryModel.findOne({ slug }).select('_id').lean();
        return category ? String(category._id) : null;
    }

    async findFiltered(
        filter: FilterQuery<IProduct>,
        sort: Record<string, 1 | -1>,
        page: number,
        limit: number
    ): Promise<PaginatedProducts> {
        const [products, total] = await Promise.all([
            ProductModel.find(filter)
                .skip((page - 1) * limit)
                .limit(limit)
                .sort(sort)
                .populate('brand', 'nombre slug')
                .lean(),
            ProductModel.countDocuments(filter),
        ]);
        return { products, total };
    }

    // Búsqueda en índice Atlas Search (dropdown del buscador)
    async searchIndex(searchText: string): Promise<unknown[]> {
            const pipeline: any[] = [
                // 1. Etapa de Búsqueda (Atlas Search)
                // Usamos el mismo índice 'ecommerce_search_products' que creamos para la página principal
                {
                    $search: {
                        index: "ecommerce_search_products",
                        compound: {
                            should: [
                                {
                                    text: {
                                        query: searchText,
                                        path: "nombre",
                                        score: { boost: { value: 3 } }, // Prioridad 1: Coincidencia en Nombre
                                        fuzzy: { maxEdits: 1 } // Permite pequeños errores (ej: "ipone" -> "iphone")
                                    }
                                },
                                {
                                    text: {
                                        query: searchText,
                                        path: "variants.nombre",
                                        score: { boost: { value: 2 } }, // Prioridad 2: Coincidencia en Variante
                                        fuzzy: { maxEdits: 1 }
                                    }
                                },
                                {
                                    text: {
                                        query: searchText,
                                        path: "descripcion",
                                        score: { boost: { value: 1 } }, // Prioridad 3: Descripción
                                        fuzzy: { maxEdits: 1 }
                                    }
                                }
                            ],
                            minimumShouldMatch: 1 // Al menos una coincidencia es necesaria
                        }
                    }
                },
                // 2. Match (Filtros duros)
                // Filtramos por activos. Nota: Es más eficiente hacer esto después del search
                // a menos que isActive esté indexado como "token" en Atlas Search.
                {
                    $match: {
                        isActive: true
                    }
                },
                // 3. Limit (Solo necesitamos 5 para el dropdown)
                {
                    $limit: 5
                },
                // 4. Project (Equivalente a .select() y .slice())
                {
                    $project: {
                        _id: 1,
                        nombre: 1,
                        precio: 1,
                        precioComparativo: 1,
                        breand: 1,
                        slug: 1,
                        esDestacado: 1,
                        esNuevo: 1,
                        // MongoDB Aggregation usa $slice para recortar arrays
                        imagenes: { $slice: ["$imagenes", 1] }
                    }
                }
            ];

        return await ProductModel.aggregate(pipeline);
    }
}

function escapeRegex(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
