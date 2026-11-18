// File: backend/src/modules/advertisement/repositories/advertisement.repository.interface.ts
import { AdLayoutType, IAdvertisement } from '../../../models/advertisement.model';

export interface AdData {
    title: string;
    subtitle?: string;
    imageUrl?: string;
    linkTo?: string;
    layout: AdLayoutType;
    isActive?: boolean;
    startDate?: Date | null;
    endDate?: Date | null;
}

// Todos los métodos devuelven objetos planos.
export interface IAdvertisementRepository {
    /** Activos cuya vigencia incluye `at` (fechas null o ausentes = sin límite), más recientes primero. */
    findActiveAt(at: Date): Promise<IAdvertisement[]>;
    findPaginated(page: number, limit: number): Promise<{ items: IAdvertisement[]; total: number }>;
    findById(id: string): Promise<IAdvertisement | null>;
    create(data: AdData): Promise<IAdvertisement>;
    update(id: string, data: Partial<AdData>): Promise<IAdvertisement | null>;
    delete(id: string): Promise<IAdvertisement | null>;
}
