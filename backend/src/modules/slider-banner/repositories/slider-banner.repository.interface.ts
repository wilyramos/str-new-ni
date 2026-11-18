// File: backend/src/modules/sliderbanner/repositories/sliderbanner.repository.interface.ts
import { ISliderBanner } from '../../../models/slider-banner.model';

/** Datos editables de un banner (sin _id ni fechas de auditoría). */
export type BannerData = Partial<Omit<ISliderBanner, '_id' | 'createdAt' | 'updatedAt'>>;

export interface BannerFilters {
    isActive?: boolean;
    search?: string;
}

// Todos los métodos devuelven objetos planos.
export interface ISliderBannerRepository {
    /** Activos cuya programación incluye `at`, por orden (máximo `limit`). */
    findVisibleAt(at: Date, limit: number): Promise<ISliderBanner[]>;
    findPaginated(filters: BannerFilters, page: number, limit: number): Promise<{ items: ISliderBanner[]; total: number }>;
    findById(id: string): Promise<ISliderBanner | null>;
    /** Mayor `order` registrado, o null si no hay banners. */
    findMaxOrder(): Promise<number | null>;
    create(data: BannerData): Promise<ISliderBanner>;
    update(id: string, data: BannerData): Promise<ISliderBanner | null>;
    /** Invierte isActive de forma atómica. */
    toggleActive(id: string): Promise<ISliderBanner | null>;
    delete(id: string): Promise<boolean>;
    setOrders(items: { id: string; order: number }[]): Promise<void>;
}
