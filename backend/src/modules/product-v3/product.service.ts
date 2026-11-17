// backend/src/modules/product/product.service.ts
import { IProductRepository } from './repositories/product.repository.interface';
import { AppError } from '../../utils/AppError';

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

function toPositiveInt(raw: string | undefined, fallback: number): number {
    const n = parseInt(String(raw ?? ''), 10);
    return Number.isNaN(n) || n <= 0 ? fallback : n;
}