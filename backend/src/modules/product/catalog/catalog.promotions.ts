// File: backend/src/modules/product/catalog/catalog.promotions.ts
// Listados de promoción: ofertas y novedades.
import { IProductRepository } from '../repositories/product.repository.interface';
import { CATALOG_FACET } from './catalog.facets';
import { QueryParams, toPositiveInt, first, hasText } from './catalog.utils';

export async function getOffers(repo: IProductRepository, query: QueryParams) {
    const text = first(query.query);
    const page = Math.max(1, toPositiveInt(first(query.page), 1));
    const limit = Math.max(1, toPositiveInt(first(query.limit), 24));
    const skip = (page - 1) * limit;
    const sort = first(query.sort);
    const priceRange = first(query.priceRange);
    const slugsParam = first(query.slugs);
    const slugArray = slugsParam ? slugsParam.split(',').filter(Boolean) : [];

    const context = await repo.resolveContext(slugArray);

    const pipeline: any[] = [];

    // Fase 1: búsqueda dentro de ofertas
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

    // Fase 2: filtro maestro de ofertas
    const matchStage: any = {
        isActive: true,
        precioComparativo: { $exists: true, $ne: null },
        $expr: { $gt: ['$precioComparativo', '$precio'] },
    };

    if (context.category) matchStage.categoria = context.category._id;
    if (context.brand) matchStage.brand = context.brand._id;
    if (context.line) matchStage.line = context.line._id;

    if (priceRange) {
        const [min, max] = priceRange.split('-').map(Number);
        if (!isNaN(min) && !isNaN(max)) {
            matchStage.$and = matchStage.$and || [];
            matchStage.$and.push({
                $or: [
                    { precio: { $gte: min, $lte: max } },
                    { 'variants.precio': { $gte: min, $lte: max } },
                ],
            });
        }
    }

    const reserved = ['limit', 'slugs', 'page', 'sort', 'priceRange', 'query'];
    const attrConditions: any[] = [];
    for (const key of Object.keys(query)) {
        if (reserved.includes(key)) continue;
        const raw = query[key];
        const values = (Array.isArray(raw) ? raw : [raw]).filter((v): v is string => typeof v === 'string');
        if (values.length > 0) {
            attrConditions.push({
                $or: [
                    { [`atributos.${key}`]: { $in: values } },
                    { variants: { $elemMatch: { [`atributos.${key}`]: { $in: values } } } },
                ],
            });
        }
    }
    if (attrConditions.length > 0) {
        matchStage.$and = matchStage.$and || [];
        matchStage.$and.push(...attrConditions);
    }
    if (matchStage.$and && matchStage.$and.length === 0) delete matchStage.$and;

    pipeline.push({ $match: matchStage });

    // Fase 3: ordenamiento
    let sortStage: any = {};
    if (sort) {
        switch (sort) {
            case 'price-asc': sortStage = { precio: 1 }; break;
            case 'price-desc': sortStage = { precio: -1 }; break;
            case 'name-asc': sortStage = { nombre: 1 }; break;
            case 'recientes': sortStage = { createdAt: -1 }; break;
            default: sortStage = { esDestacado: -1, stock: -1 };
        }
    } else if (hasText(text)) {
        sortStage = { unused: { $meta: 'searchScore' } };
    } else {
        sortStage = { esDestacado: -1, createdAt: -1 };
    }

    // Fase 4: facetas (solo marcas/categorías/líneas con productos en oferta)
    pipeline.push({
        $facet: {
            products: [
                ...(sortStage.unused ? [{ $sort: { score: { $meta: 'searchScore' } } }] : [{ $sort: sortStage }]),
                { $skip: skip },
                { $limit: limit },
                { $lookup: { from: 'brands', localField: 'brand', foreignField: '_id', as: 'brand' } },
                { $unwind: { path: '$brand', preserveNullAndEmptyArrays: true } },
                { $addFields: { lineObjectId: { $toObjectId: '$line' } } },
                { $lookup: { from: 'lines', localField: 'lineObjectId', foreignField: '_id', as: 'line' } },
                { $unwind: { path: '$line', preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        nombre: 1, slug: 1, precio: 1, precioComparativo: 1,
                        imagenes: 1, stock: 1, atributos: 1, variants: 1,
                        brand: { nombre: 1, slug: 1 },
                        line: { nombre: 1, slug: 1 },
                        categoria: 1, esDestacado: 1,
                        // $meta searchScore solo es válido si hay un $search en el pipeline
                        ...(hasText(text) ? { score: { $meta: 'searchScore' } } : {}),
                    },
                },
            ],
            totalCount: [{ $count: 'count' }],
            brands: [
                { $group: { _id: '$brand' } },
                { $lookup: { from: 'brands', localField: '_id', foreignField: '_id', as: 'b' } },
                { $unwind: '$b' },
                { $project: { id: '$b._id', nombre: '$b.nombre', slug: '$b.slug' } },
                { $sort: { nombre: 1 } },
            ],
            lines: [
                { $match: { line: { $exists: true, $ne: null } } },
                { $group: { _id: '$line' } },
                { $addFields: { lineIdObj: { $toObjectId: '$_id' } } },
                { $lookup: { from: 'lines', localField: 'lineIdObj', foreignField: '_id', as: 'l' } },
                { $unwind: '$l' },
                { $project: { id: '$l._id', nombre: '$l.nombre', slug: '$l.slug' } },
                { $sort: { nombre: 1 } },
            ],
            categories: [
                { $group: { _id: '$categoria' } },
                { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'c' } },
                { $unwind: '$c' },
                { $project: { id: '$c._id', nombre: '$c.nombre', slug: '$c.slug' } },
                { $sort: { nombre: 1 } },
            ],
            atributos: CATALOG_FACET.atributos,
            price: [{ $group: { _id: null, min: { $min: '$precio' }, max: { $max: '$precio' } } }],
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
            price: data.price || [],
        },
        context: {
            categoryName: context.category ? context.category.nombre : 'Ofertas',
            brandName: context.brand ? context.brand.nombre : null,
            lineName: context.line ? context.line.nombre : null,
            searchQuery: text || null,
        },
        isFallback: false,
    };
}

export async function getNewArrivals(repo: IProductRepository, query: QueryParams) {
    const page = Math.max(1, toPositiveInt(first(query.page), 1));
    const limit = Math.max(1, toPositiveInt(first(query.limit), 24));
    const skip = (page - 1) * limit;
    const sort = first(query.sort);
    const priceRange = first(query.priceRange);

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - 45);

    // Filtro maestro
    const matchStage: any = {
        isActive: true,
        $or: [{ esNuevo: true }, { createdAt: { $gte: daysAgo } }],
    };

    if (priceRange) {
        const [min, max] = priceRange.split('-').map(Number);
        if (!isNaN(min) && !isNaN(max)) {
            matchStage.$and = matchStage.$and || [];
            matchStage.$and.push({
                $or: [
                    { precio: { $gte: min, $lte: max } },
                    { 'variants.precio': { $gte: min, $lte: max } },
                ],
            });
        }
    }

    // Atributos dinámicos (cualquier query que no sea reservado)
    const reserved = ['limit', 'page', 'sort', 'priceRange'];
    const attrConditions: any[] = [];
    for (const key of Object.keys(query)) {
        if (reserved.includes(key)) continue;
        const raw = query[key];
        const values = (Array.isArray(raw) ? raw : [raw]).filter((v): v is string => typeof v === 'string');
        if (values.length > 0) {
            attrConditions.push({
                $or: [
                    { [`atributos.${key}`]: { $in: values } },
                    { 'variants.atributos': { $elemMatch: { [key]: { $in: values } } } },
                ],
            });
        }
    }
    if (attrConditions.length > 0) {
        matchStage.$and = matchStage.$and || [];
        matchStage.$and.push(...attrConditions);
    }

    let sortStage: any = { createdAt: -1 };
    if (sort === 'price-asc') sortStage = { precio: 1 };
    if (sort === 'price-desc') sortStage = { precio: -1 };

    const pipeline: any[] = [
        { $match: matchStage },
        {
            $facet: {
                products: [
                    { $sort: sortStage },
                    { $skip: skip },
                    { $limit: limit },
                    { $lookup: { from: 'brands', localField: 'brand', foreignField: '_id', as: 'brand' } },
                    { $unwind: { path: '$brand', preserveNullAndEmptyArrays: true } },
                    { $lookup: { from: 'productlines', localField: 'line', foreignField: '_id', as: 'line' } },
                    { $unwind: { path: '$line', preserveNullAndEmptyArrays: true } },
                    {
                        $project: {
                            nombre: 1, slug: 1, precio: 1, precioComparativo: 1,
                            imagenes: 1, stock: 1, atributos: 1, variants: 1,
                            brand: { nombre: 1, slug: 1 },
                            line: { nombre: 1, slug: 1 },
                            categoria: 1, esDestacado: 1, esNuevo: 1, createdAt: 1,
                        },
                    },
                ],
                totalCount: [{ $count: 'count' }],
                brands: [
                    { $group: { _id: '$brand' } },
                    { $match: { _id: { $ne: null } } },
                    { $lookup: { from: 'brands', localField: '_id', foreignField: '_id', as: 'b' } },
                    { $unwind: '$b' },
                    { $project: { id: { $toString: '$b._id' }, nombre: '$b.nombre', slug: '$b.slug' } },
                    { $sort: { nombre: 1 } },
                ],
                lines: [
                    { $group: { _id: '$line' } },
                    { $match: { _id: { $ne: null } } },
                    { $lookup: { from: 'productlines', localField: '_id', foreignField: '_id', as: 'l' } },
                    { $unwind: '$l' },
                    { $project: { id: { $toString: '$l._id' }, nombre: '$l.nombre', slug: '$l.slug' } },
                    { $sort: { nombre: 1 } },
                ],
                categories: [
                    { $group: { _id: '$categoria' } },
                    { $match: { _id: { $ne: null } } },
                    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'c' } },
                    { $unwind: '$c' },
                    { $project: { id: { $toString: '$c._id' }, nombre: '$c.nombre', slug: '$c.slug' } },
                    { $sort: { nombre: 1 } },
                ],
                atributos: CATALOG_FACET.atributos,
                priceRangeFacet: [
                    { $group: { _id: null, min: { $min: '$precio' }, max: { $max: '$precio' } } },
                ],
            },
        },
    ];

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
            price: data.priceRangeFacet[0]
                ? [{ min: data.priceRangeFacet[0].min, max: data.priceRangeFacet[0].max }]
                : [],
        },
        context: {
            categoryName: 'Lo Último',
            brandName: null,
            lineName: null,
            searchQuery: null,
        },
        isFallback: false,
    };
}
