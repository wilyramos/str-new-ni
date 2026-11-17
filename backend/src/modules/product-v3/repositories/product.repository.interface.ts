import { FilterQuery } from 'mongoose';
import { IProduct } from '../../../models/Product';

export interface PaginatedProducts {
    products: IProduct[];
    total: number;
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
}
