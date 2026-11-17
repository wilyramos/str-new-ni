import { FilterQuery, Types } from 'mongoose';
import { IProduct } from '../../../models/Product';

export interface PaginatedProducts {
    products: IProduct[];
    total: number;
}

// Documento mínimo de categoría, marca o línea usado para resolver slugs de catálogo
export interface ContextDoc {
    _id: Types.ObjectId;
    slug: string;
    nombre: string;
}

export interface CatalogContext {
    category: ContextDoc | null;
    brand: ContextDoc | null;
    line: ContextDoc | null;
}

export interface CollectionDoc {
    _id: Types.ObjectId;
    name: string;
    description: string | null;
    image: string | null;
    color: string | null;
}

export interface IProductRepository {
    searchForAdmin(term: string, limit: number): Promise<Partial<IProduct>[]>;
    findById(id: string): Promise<IProduct | null>; // Nuevo método
    findPaginated(filter: FilterQuery<IProduct>, page: number, limit: number): Promise<PaginatedProducts>;
    findBySlugDetailed(slug: string): Promise<IProduct | null>;
    findBrandIdBySlug(slug: string): Promise<string | null>;
    findAllSlugs(): Promise<{ slug: string; updatedAt?: Date }[]>;
    searchList(q: string, limit: number): Promise<unknown[]>;
    searchPaginated(q: string, page: number, limit: number): Promise<PaginatedProducts>;
    searchIndex(searchText: string): Promise<unknown[]>;
    findCategoryIdBySlug(slug: string): Promise<string | null>;
    findFiltered(filter: FilterQuery<IProduct>, sort: Record<string, 1 | -1>, page: number, limit: number): Promise<PaginatedProducts>;
    aggregate(pipeline: any[]): Promise<any[]>;
    resolveContext(slugs: string[]): Promise<CatalogContext>;
    findLineIdBySlug(slug: string): Promise<string | null>;
    findActiveCollectionBySlug(slug: string): Promise<CollectionDoc | null>;
}
