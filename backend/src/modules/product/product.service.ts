// backend/src/modules/product-v3/product.service.ts
import { ProductRepository } from './repositories/product.repository';
import { IProductRepository } from './repositories/product.repository.interface';
import { AppError } from '../../utils/app-error';
import { Types } from 'mongoose';

export class ProductService {
    constructor(private readonly productRepository: IProductRepository) { }

    async searchAdmin(term: string, limitStr: string) {
        console.log('[ProductService.searchAdmin] Input recibido:', { term, limitStr });

        if (!term || typeof term !== 'string' || term.trim().length === 0) {
            console.warn('[ProductService.searchAdmin] Validación fallida: término inválido');
            throw new AppError('El término de búsqueda es inválido', 400);
        }

        const parsedLimit = parseInt(limitStr, 10);
        const limit = isNaN(parsedLimit) || parsedLimit <= 0 ? 10 : parsedLimit;
        const maxLimit = limit > 50 ? 50 : limit;

        console.log('[ProductService.searchAdmin] Parámetros normalizados:', {
            term: term.trim(),
            rawLimit: limitStr,
            finalLimit: maxLimit
        });

        return await this.productRepository.searchForAdmin(term.trim(), maxLimit);
    }
    async getById(id: string) {
        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            throw new AppError('ID de producto inválido', 400);
        }

        const product = await this.productRepository.findById(id);

        if (!product) {
            throw new AppError('Producto no encontrado', 404);
        }

        return product;
    }

    // ── Lecturas de catálogo (forma de respuesta plana, igual al legacy) ──

    async getNewProducts(page?: string, limit?: string) {
        return this.paginate({ esNuevo: true }, page, limit, false);
    }

    async getDestacados(page?: string, limit?: string) {
        return this.paginate({ esDestacado: true }, page, limit, true);
    }

    async getFrontPage(page?: string, limit?: string) {
        return this.paginate({ isFrontPage: true }, page, limit, true);
    }

    async getByBrandSlug(brandSlug: string, page?: string, limit?: string) {
        const brandId = await this.productRepository.findBrandIdBySlug(brandSlug);
        if (!brandId) throw new AppError('Marca no encontrada', 404);
        return this.paginate({ brand: brandId }, page, limit, true);
    }

    async getBySlug(slug: string) {
        const product = await this.productRepository.findBySlugDetailed(slug);
        if (!product) throw new AppError('Product not found', 404);
        return product;
    }

    async getAllSlugs() {
        return this.productRepository.findAllSlugs();
    }

    // ── Lecturas para el dominio de descuentos ──

    async getLightByIds(ids: string[]) {
        return this.productRepository.findLightByIds(ids);
    }

    // Metadatos para evaluar promociones automáticas, sin exponer modelos a otros dominios
    async getDiscountMetadata(productId: string) {
        const product = await this.productRepository.findDiscountMetadata(productId);
        if (!product) return null;
        return {
            _id: String(product._id),
            categoria: product.categoria ? String(product.categoria) : undefined,
            brand: product.brand ? String(product.brand) : undefined,
            collections: product.collections ? product.collections.map((c: unknown) => String(c)) : [],
        };
    }

    // ── Personal (POS, escáner, lote y búsqueda) ──

    async getPosProducts(q?: string) {
        return this.productRepository.findPosProducts((q ?? '').trim());
    }

    async getByBarcode(code: string) {
        const product = await this.productRepository.findActiveByBarcode(code);
        if (!product) throw new AppError('Producto no encontrado', 404);
        return product;
    }

    async getManyByIds(ids: unknown) {
        if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string')) {
            throw new AppError('IDs deben ser un array de strings', 400);
        }
        return this.productRepository.findManyByIds(ids);
    }

    async searchForStaff(q?: string) {
        return this.productRepository.findBySearchText((q ?? '').trim());
    }

    // ── Administración de productos (lectura con costo, borrado, estado) ──

    async getAdminById(id: string) {
        if (!/^[0-9a-fA-F]{24}$/.test(id)) throw new AppError('ID de producto inválido', 400);
        const product = await this.productRepository.findByIdAdmin(id);
        if (!product) throw new AppError('Product not found', 404);
        return product;
    }

    async remove(id: string) {
        const deleted = await this.productRepository.deleteById(id);
        if (!deleted) throw new AppError('Producto no encontrado', 404);
        return { message: 'Producto eliminado correctamente' };
    }

    async setStatus(id: string, isActive: boolean) {
        const updated = await this.productRepository.setActiveById(id, isActive);
        if (!updated) throw new AppError('Producto no encontrado', 404);
        return {
            message: `Estado del producto actualizado correctamente a ${isActive ? 'activo' : 'inactivo'}`,
        };
    }

    // ── Productos relacionados: misma línea → misma categoría (aleatorio) → misma marca ──

    async getRelated(slug: string) {
        const LIMIT = 6;

        const base = await this.productRepository.findRelatedBase(slug);
        if (!base) throw new AppError('Producto no encontrado', 404);

        const selected = new Set<string>([String(base._id)]);
        const recommended: any[] = [];

        // 1. Misma línea (colores, capacidades, etc.)
        if (base.line) {
            const sameLine = await this.productRepository.findSameLine(base.line, base._id, LIMIT);
            for (const p of sameLine) {
                selected.add(String(p._id));
                recommended.push(p);
            }
        }
        if (recommended.length >= LIMIT) return recommended.slice(0, LIMIT);

        // 2. Misma categoría, muestra aleatoria. Sin categoría no se busca (evita mezclar todo el catálogo).
        if (base.categoria) {
            const excluded = Array.from(selected).map((id) => new Types.ObjectId(id));
            const sampled = await this.productRepository.sampleByCategory(base.categoria, excluded, LIMIT);
            for (const p of sampled) {
                if (!selected.has(String(p._id))) {
                    selected.add(String(p._id));
                    recommended.push(p);
                }
            }
        }
        if (recommended.length >= LIMIT) return recommended.slice(0, LIMIT);

        // 3. Misma marca (relleno)
        if (base.brand) {
            const brandProducts = await this.productRepository.findSameBrand(
                base.brand,
                Array.from(selected),
                LIMIT - recommended.length
            );
            for (const p of brandProducts) {
                selected.add(String(p._id));
                recommended.push(p);
            }
        }

        return recommended.slice(0, LIMIT);
    }

    // ── Filtros de catálogo ──

    async getByFilter(query: Record<string, string | string[] | undefined>) {
        const page = toPositiveInt(first(query.page), 1);
        const limit = toPositiveInt(first(query.limit), 10);

        const filter: Record<string, any> = { isActive: true };

        const category = first(query.category);
        if (category) {
            const categoryId = await this.productRepository.findCategoryIdBySlug(category);
            // Si la categoría no existe, no debe devolver productos (ni los que no tienen categoría)
            filter.categoria = categoryId ? categoryId : { $in: [] };
        }

        const brandSlug = first(query.brand);
        if (brandSlug) {
            const brandId = await this.productRepository.findBrandIdBySlug(brandSlug);
            if (brandId) filter.brand = brandId;
        }

        const priceRange = first(query.priceRange);
        if (priceRange) {
            const [minStr, maxStr] = priceRange.split('-');
            const min = Number(minStr);
            const max = Number(maxStr);
            if (isNaN(min) || isNaN(max) || min < 0 || max < 0 || min > max) {
                throw new AppError('Invalid price range', 400);
            }
            // Precio del producto base O precio de la variante
            filter.$or = [
                { precio: { $gte: min, $lte: max } },
                { 'variants.precio': { $gte: min, $lte: max } },
            ];
        }

        // Atributos dinámicos: atributos[Tamaño]=250ml,500ml ; cada uno se combina con $and
        const dynamicAttributeFilters: Record<string, unknown>[] = [];
        for (const key of Object.keys(query)) {
            if (!(key.startsWith('atributos[') && key.endsWith(']'))) continue;
            const attrKey = key.slice(10, -1);
            if (attrKey.length === 0) continue;

            const raw = query[key];
            let values: string[] = [];
            if (typeof raw === 'string') {
                values = raw.split(',').map((v) => v.trim()).filter(Boolean);
            } else if (Array.isArray(raw)) {
                values = raw.map((v) => String(v).trim()).filter(Boolean);
            }

            if (values.length > 0) {
                dynamicAttributeFilters.push({
                    $or: [
                        { [`atributos.${attrKey}`]: { $in: values } },
                        { variants: { $elemMatch: { [`atributos.${attrKey}`]: { $in: values } } } },
                    ],
                });
            }
        }
        if (dynamicAttributeFilters.length > 0) {
            filter.$and = [...(filter.$and ?? []), ...dynamicAttributeFilters];
        }

        const sort = sortOptionFor(first(query.sort));

        const { products, total } = await this.productRepository.findFiltered(filter, sort, page, limit);

        return {
            products,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalProducts: total,
        };
    }

    // ── Búsquedas públicas ──

    async searchList(q: string | undefined) {
        if (!q) throw new AppError('Invalid query', 400);
        return this.productRepository.searchList(q, 10);
    }

    async searchProducts(q: string | undefined, page?: string, limit?: string) {
        const pageNum = toPositiveInt(page, 1);
        const limitNum = toPositiveInt(limit, 10);
        const { products, total } = await this.productRepository.searchPaginated((q ?? '').trim(), pageNum, limitNum);

        if (products.length === 0) throw new AppError('No se encontraron productos', 404);

        return {
            products,
            totalPages: Math.ceil(total / limitNum),
            currentPage: pageNum,
            totalProducts: total,
        };
    }

    async searchIndex(q: string | undefined) {
        const text = (q ?? '').trim();
        if (!text) return [];
        return this.productRepository.searchIndex(text);
    }

    private async paginate(
        filter: Record<string, unknown>,
        pageRaw: string | undefined,
        limitRaw: string | undefined,
        requireResults: boolean
    ) {
        const page = toPositiveInt(pageRaw, 1);
        const limit = toPositiveInt(limitRaw, 10);

        const { products, total } = await this.productRepository.findPaginated(filter, page, limit);

        if (requireResults && products.length === 0) {
            throw new AppError('No se encontraron productos', 404);
        }

        return {
            products,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalProducts: total,
        };
    }
}

function first(value: string | string[] | undefined): string | undefined {
    if (Array.isArray(value)) return value[0];
    return value;
}

function sortOptionFor(sort: string | undefined): Record<string, 1 | -1> {
    switch (sort) {
        case 'price-asc': return { precio: 1 };
        case 'price-desc': return { precio: -1 };
        case 'name-asc': return { nombre: 1 };
        case 'name-desc': return { nombre: -1 };
        case 'recientes': return { createdAt: -1 };
        default: return { stock: -1, createdAt: -1 };
    }
}

function toPositiveInt(raw: string | undefined, fallback: number): number {
    const n = parseInt(String(raw ?? ''), 10);
    return Number.isNaN(n) || n <= 0 ? fallback : n;
}
// Instancia para otros dominios (descuentos)
export const productServiceV3 = new ProductService(new ProductRepository());
