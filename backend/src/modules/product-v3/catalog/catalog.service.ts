// backend/src/modules/product-v3/catalog/catalog.service.ts
import { Types } from 'mongoose';
import { IProductRepository } from '../repositories/product.repository.interface';
import { CATALOG_FACET } from './catalog.facets';
import { processProductImages } from './catalog.images';
import { getCategoryFamilyIds } from '../../../services/category.service';
import { AppError } from '../../../utils/AppError';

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

    // Resolución por slugs (/catalog/resolve): categoría (con subcategorías), marca, línea y atributos.
    async getCatalogBySlugs(query: QueryParams) {
        const text = first(query.query);
        const page = Math.max(1, toPositiveInt(first(query.page), 1));
        const limit = Math.max(1, toPositiveInt(first(query.limit), 24));
        const skip = (page - 1) * limit;
        const sort = first(query.sort);
        const priceMin = first(query.priceMin);
        const priceMax = first(query.priceMax);
        const slugsParam = first(query.slugs);
        const slugArray = slugsParam ? slugsParam.split(',').filter(Boolean) : [];

        const context = await this.productRepository.resolveContext(slugArray);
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

        const [data] = await this.productRepository.aggregate(pipeline);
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

    // Página de colección (/collections/:slug/catalog). Solo productos de la colección.
    async getCatalogByCollectionSlug(slug: string, query: QueryParams) {
        const collection = await this.productRepository.findActiveCollectionBySlug(slug);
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
            const id = await this.productRepository.findCategoryIdBySlug(categoriaSlug);
            if (id) matchStage.categoria = new Types.ObjectId(id);
        }

        const brandSlug = first(query.brand);
        if (brandSlug) {
            const id = await this.productRepository.findBrandIdBySlug(brandSlug);
            if (id) matchStage.brand = new Types.ObjectId(id);
        }

        const lineSlug = first(query.line);
        if (lineSlug) {
            // La línea se guarda como ObjectId; comparar como string no coincidía nunca
            const id = await this.productRepository.findLineIdBySlug(lineSlug);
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

        const [data] = await this.productRepository.aggregate(pipeline);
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

    // Ofertas: productos con precioComparativo mayor al precio actual.
    // Si se envían slugs (categoría/marca/línea), se filtra por ese contexto.
    async getOffers(query: QueryParams) {
        const text = first(query.query);
        const page = Math.max(1, toPositiveInt(first(query.page), 1));
        const limit = Math.max(1, toPositiveInt(first(query.limit), 24));
        const skip = (page - 1) * limit;
        const sort = first(query.sort);
        const priceRange = first(query.priceRange);
        const slugsParam = first(query.slugs);
        const slugArray = slugsParam ? slugsParam.split(',').filter(Boolean) : [];

        const context = await this.productRepository.resolveContext(slugArray);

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

        const [data] = await this.productRepository.aggregate(pipeline);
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

    // Novedades: productos marcados como nuevos o creados en los últimos 45 días.
    // Respuesta con la forma de CatalogResponseSchema (pagination / filters / context).
    async getNewArrivals(query: QueryParams) {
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

        const [data] = await this.productRepository.aggregate(pipeline);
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
}
