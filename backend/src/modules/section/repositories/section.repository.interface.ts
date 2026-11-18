// File: backend/src/modules/section/repositories/section.repository.interface.ts
import { Types } from 'mongoose';
import { ISection, ISectionBlock, ISectionSettings, SectionType } from '../../../models/section.model';

export interface SectionProductSummary {
    _id: Types.ObjectId;
    nombre: string;
    precio?: number;
    imagenes?: string[];
    slug: string;
    stock?: number;
}

/** Sección con los productos de sus bloques resueltos (null si fueron eliminados). */
export type SectionWithProducts = Omit<ISection, 'blocks'> & {
    blocks: (Omit<ISectionBlock, 'productId'> & { productId?: SectionProductSummary | null })[];
};

/** Bloque de entrada: el producto llega como id en texto. */
export type NewSectionBlock = Omit<ISectionBlock, 'productId'> & { productId?: string };

export interface NewSection {
    title: string;
    slug: string;
    type: SectionType;
    order?: number;
    isActive?: boolean;
    settings: ISectionSettings;
    blocks: NewSectionBlock[];
}

/** Cambios de una actualización: campos a fijar (admite notación de puntos) y campos a quitar. */
export interface SectionChanges {
    set: Record<string, unknown>;
    unset: string[];
}

// Todos los métodos devuelven objetos planos.
export interface ISectionRepository {
    findActive(): Promise<SectionWithProducts[]>;
    findPaginated(page: number, limit: number): Promise<{ items: SectionWithProducts[]; total: number }>;
    findById(id: string): Promise<SectionWithProducts | null>;
    findActiveBySlug(slug: string): Promise<SectionWithProducts | null>;
    /** Otra sección (distinta de `excludeId`) con el mismo slug. */
    existsSlug(slug: string, excludeId?: string): Promise<boolean>;
    create(data: NewSection): Promise<ISection>;
    update(id: string, changes: SectionChanges): Promise<SectionWithProducts | null>;
    delete(id: string): Promise<boolean>;
    setOrders(items: { id: string; order: number }[]): Promise<void>;
}
