import { FilterQuery, Types } from 'mongoose';
import { IProduct } from '../../../models/product.model';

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

// Datos mínimos del producto base para calcular relacionados
export interface RelatedBase {
    _id: Types.ObjectId;
    categoria?: Types.ObjectId | null;
    brand?: Types.ObjectId | null;
    line?: Types.ObjectId | null;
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
    findRelatedBase(slug: string): Promise<RelatedBase | null>;
    findSameLine(lineId: Types.ObjectId, excludeId: Types.ObjectId, limit: number): Promise<any[]>;
    sampleByCategory(categoryId: Types.ObjectId, excludedIds: Types.ObjectId[], size: number): Promise<any[]>;
    findSameBrand(brandId: Types.ObjectId, excludedIds: string[], limit: number): Promise<any[]>;
    findByIdAdmin(id: string): Promise<any | null>;
    deleteById(id: string): Promise<boolean>;
    setActiveById(id: string, isActive: boolean): Promise<boolean>;
    categoryIsActive(id: string | undefined): Promise<boolean>;
    findSystemCollectionIds(): Promise<string[]>;
    findProductDoc(id: string): Promise<any | null>;
    saveProductDoc(doc: any): Promise<void>;
    addImagesToSet(id: string, urls: string[]): Promise<any | null>;
    insertProduct(data: Record<string, unknown>): Promise<void>;
    findAdminPage(filter: FilterQuery<IProduct>, sort: Record<string, 1 | -1>, page: number, limit: number): Promise<PaginatedProducts>;
    findPosProducts(query: string): Promise<any[]>;
    findActiveByBarcode(code: string): Promise<any | null>;
    findManyByIds(ids: string[]): Promise<any[]>;
    findBySearchText(query: string): Promise<any[]>;
    findLightByIds(ids: string[]): Promise<any[]>;
    findDiscountMetadata(id: string): Promise<any | null>;
}
