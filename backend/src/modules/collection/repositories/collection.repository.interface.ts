// File: backend/src/modules/collection/repositories/collection.repository.interface.ts
import { Types } from 'mongoose';
import { CollectionType, ICollection } from '../../../models/collection.model';

/** Datos editables de una colección (sin campos de sistema ni auditoría). */
export type CollectionData = Partial<
    Omit<ICollection, '_id' | 'isSystem' | 'deletedAt' | 'createdAt' | 'updatedAt'>
>;

export interface CollectionFilters {
    isActive?: boolean;
    type?: CollectionType;
    showInHomepage?: boolean;
}

/** Producto tal como se muestra dentro de una colección. */
export interface CollectionProduct {
    _id: Types.ObjectId;
    nombre: string;
    slug: string;
    precio?: number;
    precioComparativo?: number;
    imagenes?: string[];
    stock?: number;
    [key: string]: unknown;
}

// Todos los métodos devuelven objetos planos y excluyen las colecciones eliminadas.
export interface ICollectionRepository {
    findAll(filters: CollectionFilters): Promise<ICollection[]>;
    findById(id: string): Promise<ICollection | null>;
    findActiveBySlug(slug: string): Promise<ICollection | null>;
    /** Colecciones activas, en el inicio y vigentes en `at`, por orden del inicio. */
    findHomepageAt(at: Date): Promise<ICollection[]>;
    /** Promociones activas cuya vigencia (con fechas definidas) incluye `at`. */
    findPromotionsAt(at: Date): Promise<ICollection[]>;
    /** Slugs existentes que son `base` o `base-N` (excepto `excludeId`). */
    findSlugsLike(base: string, excludeId?: string): Promise<string[]>;
    existsName(name: string, excludeId?: string): Promise<boolean>;
    create(data: CollectionData & { name: string; slug: string; type: CollectionType }): Promise<ICollection>;
    update(id: string, data: CollectionData): Promise<ICollection | null>;
    softDelete(id: string): Promise<ICollection | null>;
    /** Asigna `field` = posición (desde 1) según el orden de los ids. */
    setPositions(field: 'order' | 'homepageOrder', orderedIds: string[], onlyHomepage: boolean): Promise<void>;

    // ── Productos de la colección ──
    findProducts(collectionId: string, skip: number, limit: number): Promise<{ products: CollectionProduct[]; total: number }>;
    /** Productos más recientes para la sección del inicio (con la marca resuelta). */
    findHomepageProducts(collectionId: string, limit: number): Promise<CollectionProduct[]>;
    addProducts(collectionId: string, productIds: string[]): Promise<void>;
    removeProduct(collectionId: string, productId: string): Promise<void>;
}
