// File: backend/src/modules/page/repositories/page.repository.interface.ts
import { IPage, IPageSeo } from '../../../models/page.model';

export interface PageData {
    title: string;
    slug: string;
    content: string;
    isActive?: boolean;
    seo?: IPageSeo;
}

// Todos los métodos devuelven objetos planos.
export interface IPageRepository {
    findActiveBySlug(slug: string): Promise<IPage | null>;
    findPaginated(page: number, limit: number): Promise<{ items: IPage[]; total: number }>;
    findById(id: string): Promise<IPage | null>;
    /** Otra página (distinta de `excludeId`) con el mismo slug. */
    existsSlug(slug: string, excludeId?: string): Promise<boolean>;
    create(data: PageData): Promise<IPage>;
    update(id: string, data: Partial<PageData>): Promise<IPage | null>;
    delete(id: string): Promise<IPage | null>;
}
