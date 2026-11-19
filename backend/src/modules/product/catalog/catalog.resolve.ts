// File: backend/src/modules/product/catalog/catalog.resolve.ts
// Resolución por slugs (/catalog/resolve): categoría (con subcategorías), marca, línea y atributos.
import { Types } from 'mongoose';
import { IProductRepository } from '../repositories/product.repository.interface';
import { CATALOG_FACET } from './catalog.facets';
import { processProductImages } from './catalog.images';
import { getCategoryFamilyIds } from '../../category/category-family';
import { QueryParams, toPositiveInt, first, hasText } from './catalog.utils';

export async function getCatalogBySlugs(repo: IProductRepository, query: QueryParams) {
    const text = first(query.query);
    const page = Math.max(1, toPositiveInt(first(query.page), 1));
    const limit = Math.max(1, toPositiveInt(first(query.limit), 24));
    const skip = (page - 1) * limit;
    const sort = first(query.sort);
    const priceMin = first(query.priceMin);
    const priceMax = first(query.priceMax);
    const slugsParam = first(query.slugs);
    const slugArray = slugsParam ? slugsParam.split(',').filter(Boolean) : [];

    const context = await repo.resolveContext(slugArray);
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

    // Filtros duros
    const matchStage: any = { isActive: true };

    if (context.category) {
        const familyIds: any[] = await getCategoryFamilyIds(context.category._id.toString());
        matchStage.categoria = { $in: familyIds.map((id: any) => new Types.ObjectId(id)) };
    }
    if (context.brand) matchStage.brand = context.brand._id;
    if (context.line) matchStage.line = context.line._id;

    // Precio + atributos (cada condición es atómica por producto o variante)
    const filterConditions: any[] = [];

    if (priceMin !== undefined || priceMax !== undefined) {
        const min = Number(priceMin ?? 0);
        const max = Number(priceMax ?? Infinity);
        if (!isNaN(min) && !isNaN(max)) {
            filterConditions.push({
                $or: [
                    { precio: { $gte: min, $lte: max } },
                    { 'variants.precio': { $gte: min, $lte: max } },
                ],
            });
        }
    }

    const reserved = ['limit', 'slugs', 'page', 'sort', 'priceMin', 'priceMax', 'query'];
    for (const key of Object.keys(query)) {
        if (reserved.includes(key)) continue;
        const raw = query[key];
        const values = Array.isArray(raw) ? raw : [raw];
        if (values.length > 0) {
            filterConditions.push({
                $or: [
                    { [`atributos.${key}`]: { $in: values } },
                    { variants: { $elemMatch: { [`atributos.${key}`]: { $in: values } } } },
                ],
            });
        }
    }

    if (filterConditions.length > 0) matchStage.$and = filterConditions;
    pipeline.push({ $match: matchStage });

    // Ordenamiento
    let sortStage: any = { esDestacado: -1, createdAt: -1 };
    if (sort === 'price-asc') sortStage = { precio: 1 };
    else if (sort === 'price-desc') sortStage = { precio: -1 };
    else if (hasText(text)) sortStage = { score: { $meta: 'searchScore' } };

    // Facetas: si estamos dentro de una categoría, mostramos sus atributos
    const atributosFacet = context.category
        ? CATALOG_FACET.atributos
        : [
            { $limit: 1 },
            { $project: { _id: 0, name: { $literal: [] }, values: { $literal: [] } } },
            { $match: { name: { $ne: [] } } },
        ];

    pipeline.push({
        $facet: {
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
                        atributos: 1, variants: 1, brand: 1, line: 1, categoria: 1,
                        esDestacado: 1, esNuevo: 1, createdAt: 1,
                    },
                },
            ],
            totalCount: [{ $count: 'count' }],
            brands: CATALOG_FACET.brands,
            lines: CATALOG_FACET.lines,
            categories: CATALOG_FACET.categories,
            priceRangeFacet: CATALOG_FACET.priceRangeFacet,
            atributos: atributosFacet,
        },
    });

    const [data] = await repo.aggregate(pipeline);
    const totalProducts = data.totalCount[0]?.count || 0;

    // Imágenes de la variante que coincide con los atributos filtrados
    const dynamicFilters: Record<string, unknown> = {};
    for (const key of Object.keys(query)) {
        if (!reserved.includes(key)) dynamicFilters[key] = query[key];
    }
    const products = processProductImages(data.products || [], dynamicFilters);

    return {
        products,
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
            categoryName: context.category ? context.category.nombre : null,
            brandName: context.brand ? context.brand.nombre : null,
            lineName: context.line ? context.line.nombre : null,
            searchQuery: text || null,
        },
        isFallback: false,
    };
}
