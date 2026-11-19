// backend/src/modules/product/catalog/catalog.service.ts
// Fachada del catálogo. La lógica vive en los módulos catalog.*; aquí se mantiene la API de la clase.
import { IProductRepository } from '../repositories/product.repository.interface';
import { QueryParams } from './catalog.utils';
import { getMainPage } from './catalog.main-page';
import { getCatalogBySlugs } from './catalog.resolve';
import { getCatalogByCollectionSlug } from './catalog.collection';
import { getOffers, getNewArrivals } from './catalog.promotions';

export class CatalogService {
    constructor(private readonly productRepository: IProductRepository) {}

    async getMainPage(query: QueryParams) {
        return getMainPage(this.productRepository, query);
    }

    async getCatalogBySlugs(query: QueryParams) {
        return getCatalogBySlugs(this.productRepository, query);
    }

    async getCatalogByCollectionSlug(slug: string, query: QueryParams) {
        return getCatalogByCollectionSlug(this.productRepository, slug, query);
    }

    async getOffers(query: QueryParams) {
        return getOffers(this.productRepository, query);
    }

    async getNewArrivals(query: QueryParams) {
        return getNewArrivals(this.productRepository, query);
    }
}
