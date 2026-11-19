// File: backend/src/modules/product/catalog/catalog.collection.ts
// Catálogo de una colección (/collections/:slug/catalog).
import { Types } from 'mongoose';
import { IProductRepository } from '../repositories/product.repository.interface';
import { CATALOG_FACET } from './catalog.facets';
import { AppError } from '../../../utils/app-error';
import { QueryParams, toPositiveInt, first, hasText } from './catalog.utils';

export async function getCatalogByCollectionSlug(repo: IProductRepository, slug: string, query: QueryParams) {
    const collection = await repo.findActiveCollectionBySlug(slug);
    if (!collection) throw new AppError('Colección no encontrada', 404);

    const text = first(query.query);
    const page = Math.max(1, toPositiveInt(first(query.page), 1));
    const limit = Math.max(1, toPositiveInt(first(query.limit), 24));
    const skip = (page - 1) * limit;
    const sort = first(query.sort);
    const priceMin = first(query.priceMin);
    const priceMax = first(query.priceMax);

    const pipeline: any[] = [];

    if (hasText(text)) {
        pipeline.push({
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

    const matchStage: any = { isActive: true, collections: collection._id };

    if (priceMin !== undefined || priceMax !== undefined) {
        const min = Number(priceMin ?? 0);
        const max = Number(priceMax ?? Infinity);
        if (!isNaN(min) && !isNaN(max)) {
            matchStage.$or = [
                { precio: { $gte: min, $lte: max } },
                { 'variants.precio': { $gte: min, $lte: max } },
            ];
        }
    }

    // Categoría, marca y línea llegan como slugs (?categoria=&brand=&line=)
    const categoriaSlug = first(query.categoria);
    if (categoriaSlug) {
        const id = await repo.findCategoryIdBySlug(categoriaSlug);
        if (id) matchStage.categoria = new Types.ObjectId(id);
    }

    const brandSlug = first(query.brand);
    if (brandSlug) {
        const id = await repo.findBrandIdBySlug(brandSlug);
        if (id) matchStage.brand = new Types.ObjectId(id);
    }

    const lineSlug = first(query.line);
    if (lineSlug) {
        // La línea se guarda como ObjectId; comparar como string no coincidía nunca
        const id = await repo.findLineIdBySlug(lineSlug);
        if (id) matchStage.line = new Types.ObjectId(id);
    }

    // Atributos dinámicos (todo lo que no sea parámetro reservado)
    const reserved = ['slugs', 'page', 'limit', 'sort', 'priceMin', 'priceMax', 'query', 'categoria', 'brand', 'line'];
    const attrConditions: any[] = [];
    for (const key of Object.keys(query)) {
        if (reserved.includes(key)) continue;
        const raw = query[key];
        const values = Array.isArray(raw) ? raw : [raw];
        if (values.length > 0) {
            attrConditions.push({
                $or: [
                    { [`atributos.${key}`]: { $in: values } },
                    { variants: { $elemMatch: { [`atributos.${key}`]: { $in: values } } } },
                ],
            });
        }
    }
    if (attrConditions.length > 0) matchStage.$and = attrConditions;

    pipeline.push({ $match: matchStage });

    // Ordenamiento (la búsqueda por texto tiene prioridad, igual que el legacy)
    let sortStage: any = { esDestacado: -1, createdAt: -1 };
    if (sort === 'price-asc') sortStage = { precio: 1 };
    if (sort === 'price-desc') sortStage = { precio: -1 };
    if (hasText(text)) sortStage = { score: { $meta: 'searchScore' } };

    pipeline.push({
        $facet: {
            ...CATALOG_FACET,
            products: [
                { $sort: sortStage },
                { $skip: skip },
                { $limit: limit },
                { $lookup: { from: 'brands', localField: 'brand', foreignField: '_id', as: 'brand' } },
                { $unwind: { path: '$brand', preserveNullAndEmptyArrays: true } },
                { $addFields: { lineObjectId: { $toObjectId: '$line' } } },
                { $lookup: { from: 'productlines', localField: 'lineObjectId', foreignField: '_id', as: 'line' } },
                { $unwind: { path: '$line', preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        nombre: 1, slug: 1, precio: 1, precioComparativo: 1, imagenes: 1, stock: 1,
                        atributos: 1, variants: 1, brand: { nombre: 1, slug: 1 }, line: { nombre: 1, slug: 1 },
                        categoria: 1, esDestacado: 1, esNuevo: 1, rating: 1, numReviews: 1,
                    },
                },
            ],
        },
    });

    const [data] = await repo.aggregate(pipeline);
    const totalProducts = data.totalCount[0]?.count || 0;

    return {
        products: data.products,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalProducts / limit) || 1,
            totalItems: totalProducts,
        },
        filters: {
            brands: data.brands || [],
            lines: data.lines || [],
            categories: data.categories || [],
            atributos: data.atributos || [],
            price: data.priceRangeFacet || [],
        },
        context: {
            categoryName: null,
            brandName: null,
            lineName: null,
            searchQuery: text || null,
            collectionName: collection.name,
            collectionDesc: collection.description,
            collectionImage: collection.image,
            collectionColor: collection.color,
        },
        isFallback: false,
    };
}
