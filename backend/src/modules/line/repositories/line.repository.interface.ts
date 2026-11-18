// File: backend/src/modules/line/repositories/line.repository.interface.ts
import { IProductLine, ProductLineWithRefs } from '../../../models/line.model';

export interface LineData {
    nombre: string;
    slug: string;
    brand: string;
    category?: string;
    descripcion?: string;
    descriptionSEO?: string;
    h1Title?: string;
    image?: string;
    isActive?: boolean;
}

export interface LineFilters {
    isActive?: boolean;
    brandId?: string;
}

// Todos los métodos devuelven objetos planos.
export interface ILineRepository {
    findAll(filters: LineFilters, limit: number): Promise<ProductLineWithRefs[]>;
    findActiveBySlug(slug: string): Promise<ProductLineWithRefs | null>;
    findActiveByBrand(brandId: string): Promise<ProductLineWithRefs[]>;
    /** Otra línea (distinta de `excludeId`) con el mismo slug. */
    existsSlug(slug: string, excludeId?: string): Promise<boolean>;
    create(data: LineData): Promise<IProductLine>;
    update(id: string, data: Partial<LineData>): Promise<IProductLine | null>;
    delete(id: string): Promise<IProductLine | null>;
    brandExists(brandId: string): Promise<boolean>;
    categoryExists(categoryId: string): Promise<boolean>;
    /** Hay productos que usan la línea. */
    isInUse(id: string): Promise<boolean>;
}
