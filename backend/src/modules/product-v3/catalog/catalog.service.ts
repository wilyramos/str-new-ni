// backend/src/modules/product-v3/catalog/catalog.service.ts
import { Types } from 'mongoose';
import { IProductRepository } from '../repositories/product.repository.interface';
import { CATALOG_FACET } from './catalog.facets';

type QueryParams = Record<string, string | string[] | undefined>;

const toPositiveInt = (raw: string | undefined, fallback: number): number => {
    const n = parseInt(String(raw ?? ''), 10);
    return Number.isNaN(n) || n <= 0 ? fallback : n;
};

const first = (value: string | string[] | undefined): string | undefined =>
    Array.isArray(value) ? value[0] : value;

const hasText = (value: string | undefined): value is string => !!value && value.trim() !== '';

export class CatalogService {
    constructor(private readonly productRepository: IProductRepository) {}

    // Página principal: búsqueda opcional, filtros, facetas y fallback de productos recientes.
    async getMainPage(query: QueryParams) {
        const text = first(query.query);
        const page = toPositiveInt(first(query.page), 1);
        const limit = toPositiveInt(first(query.limit), 10);
        const skip = (page - 1) * limit;
        const category = first(query.category);
        const priceRange = first(query.priceRange);
        const sort = first(query.sort);

        // 1. Pipeline base (search + match)
        const basePipeline: any[] = [];

        if (hasText(text)) {
            basePipeline.push({
                $search: {
                    index: 'ecommerce_search_products',
                    compound: {
                        should: [
                            { text: { query: text, path: 'nombre', score: { boost: { value: 3 } }, fuzzy: { maxEdits: 1 } } },
                            { text: { query: text, path: 'variants.nombre', score: { boost: { value: 2 } }, fuzzy: { maxEdits: 1 } } },
                            { text: { query: text, path: 'descripcion', fuzzy: { maxEdits: 1 } } },
                        ],
                        minimumShouldMatch: 1,
                    },
                },
            });
        }

        // B) $match (filtros duros)
        const matchStage: any = { isActive: true };

        if (category) {
            const categoryId = await this.productRepository.findCategoryIdBySlug(category);
            // Categoría inexistente: no devolver productos
            matchStage.categoria = categoryId ? new Types.ObjectId(categoryId) : { $in: [] };
        }

        const brandSlug = first(query.brand);
        if (brandSlug) {
            const brandId = await this.productRepository.findBrandIdBySlug(brandSlug);
            if (brandId) matchStage.brand = new Types.ObjectId(brandId);
        }

        if (priceRange) {
            const [minStr, maxStr] = priceRange.split('-');
            const min = Number(minStr);
            const max = Number(maxStr);
            if (!isNaN(min) && !isNaN(max)) {
                matchStage.$or = [
                    { precio: { $gte: min, $lte: max } },
                    { 'variants.precio': { $gte: min, $lte: max } },
                ];
            }
        }

        // Filtros dinámicos (atributos): cualquier query que no sea reservado
        const reserved = ['brand', 'category', 'priceRange', 'sort', 'page', 'limit', 'query'];
        const activeFilters: Record<string, string[]> = {};
        const attributeFilters: any[] = [];

        for (const key of Object.keys(query)) {
            if (reserved.includes(key)) continue;
            const raw = query[key];
            const values = (Array.isArray(raw) ? raw : [raw]).filter((v): v is string => typeof v === 'string');
            if (values.length > 0) {
                activeFilters[key] = values;
                attributeFilters.push({
                    $or: [
                        { [`atributos.${key}`]: { $in: values } },
                        { variants: { $elemMatch: { [`atributos.${key}`]: { $in: values } } } },
                    ],
                });
            }
        }

        if (attributeFilters.length > 0) matchStage.$and = attributeFilters;

        basePipeline.push({ $match: matchStage });

        // 2. Ordenamiento
        let sortStage: any = {};
        if (sort) {
            switch (sort) {
                case 'price-asc': sortStage = { precio: 1 }; break;
                case 'price-desc': sortStage = { precio: -1 }; break;
                case 'recientes': sortStage = { createdAt: -1 }; break;
                case 'name-asc': sortStage = { nombre: 1 }; break;
                case 'name-desc': sortStage = { nombre: -1 }; break;
                default: sortStage = { stock: -1, createdAt: -1 };
            }
        } else if (hasText(text)) {
            sortStage = { unused: { $meta: 'searchScore' } };
        } else {
            sortStage = { stock: -1, createdAt: -1 };
        }

        // 3. Consultas en paralelo: productos, conteo y facetas
        const productsPipeline = [
            ...basePipeline,
            ...(Object.keys(sortStage).length > 0 && !sortStage.unused ? [{ $sort: sortStage }] : []),
            { $skip: skip },
            { $limit: limit },
            { $lookup: { from: 'brands', localField: 'brand', foreignField: '_id', as: 'brand' } },
            { $unwind: { path: '$brand', preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    nombre: 1, slug: 1, descripcion: 1, precio: 1, precioComparativo: 1, costo: 1,
                    imagenes: 1, categoria: 1, brand: { _id: 1, nombre: 1, slug: 1 },
                    stock: 1, sku: 1, barcode: 1, isActive: 1, esDestacado: 1, esNuevo: 1,
                    atributos: 1, especificaciones: 1, diasEnvio: 1, fechaDisponibilidad: 1, variants: 1,
                    createdAt: 1, updatedAt: 1,
                },
            },
        ];

        const countPipeline = [...basePipeline, { $count: 'total' }];

        const filtersPipeline = [
            ...basePipeline,
            {
                $facet: {
                    brands: [
                        { $group: { _id: '$brand' } },
                        { $lookup: { from: 'brands', localField: '_id', foreignField: '_id', as: 'brand' } },
                        { $unwind: '$brand' },
                        { $project: { id: '$brand._id', nombre: '$brand.nombre', slug: '$brand.slug' } },
                    ],
                    categories: [
                        { $group: { _id: '$categoria' } },
                        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
                        { $unwind: '$category' },
                        { $project: { id: '$category._id', nombre: '$category.nombre', slug: '$category.slug' } },
                    ],
                    atributos: CATALOG_FACET.atributos,
                    price: [
                        {
                            $group: {
                                _id: null,
                                min: { $min: { $ifNull: ['$precio', { $min: '$variants.precio' }] } },
                                max: { $max: { $ifNull: ['$precio', { $max: '$variants.precio' }] } },
                            },
                        },
                    ],
                },
            },
        ];

        const [rawProducts, countResult, filtersResult] = await Promise.all([
            this.productRepository.aggregate(productsPipeline),
            this.productRepository.aggregate(countPipeline),
            this.productRepository.aggregate(filtersPipeline),
        ]);

        const totalProducts = countResult.length > 0 ? countResult[0].total : 0;
        const filters = filtersResult.length > 0 ? filtersResult[0] : {};

        // Imágenes: si hay filtros de atributos, mostrar primero las imágenes de la variante que coincide
        const processedProducts = rawProducts.map((product: any) => {
            if (Object.keys(activeFilters).length === 0 || !product.variants || product.variants.length === 0) {
                return product;
            }

            const matchedVariant = product.variants.find((variant: any) =>
                Object.keys(activeFilters).some((filterKey) => {
                    const variantAttrValue = variant.atributos ? variant.atributos[filterKey] : null;
                    return variantAttrValue && activeFilters[filterKey].includes(variantAttrValue);
                })
            );

            if (matchedVariant && matchedVariant.imagenes && matchedVariant.imagenes.length > 0) {
                const mainImages = product.imagenes || [];
                const variantImages = matchedVariant.imagenes;
                const uniqueMainImages = mainImages.filter((img: string) => !variantImages.includes(img));
                return {
                    ...product,
                    imagenes: [...variantImages, ...uniqueMainImages],
                    matchedVariantId: matchedVariant._id,
                };
            }

            return product;
        });

        let finalProducts = processedProducts;
        let isFallback = false;

        // Sin resultados en la primera página: mostrar productos recientes con stock
        if (rawProducts.length === 0 && page === 1) {
            isFallback = true;
            finalProducts = await this.productRepository.aggregate([
                { $match: { isActive: true, stock: { $gt: 0 } } },
                { $sort: { createdAt: -1 } },
                { $limit: 4 },
                { $lookup: { from: 'brands', localField: 'brand', foreignField: '_id', as: 'brand' } },
                { $unwind: { path: '$brand', preserveNullAndEmptyArrays: true } },
            ]);
        }

        return {
            products: finalProducts,
            totalPages: isFallback ? 1 : Math.ceil(totalProducts / limit),
            currentPage: page,
            totalProducts: finalProducts.length,
            filters,
        };
    }
}
