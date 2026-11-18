// File: backend/src/modules/purchase/repositories/purchase.repository.interface.ts
import { IPurchase, PurchaseWithProducts } from '../../../models/purchase.model';

export interface NewPurchaseItem {
    productId: string;
    quantity: number;
    priceUnit: number;
    totalPrice: number;
}

export interface NewPurchase {
    proveedor: string;
    items: NewPurchaseItem[];
    total: number;
}

export type CreatePurchaseResult =
    | { status: 'created'; purchase: IPurchase }
    | { status: 'product_not_found'; productId: string };

export interface PurchaseFilters {
    numeroCompra?: number;
    proveedor?: string;
    /** Rango de creación [desde, hasta]. */
    createdBetween?: { from: Date; to: Date };
}

export interface IPurchaseRepository {
    /**
     * Registra la compra y, en la misma transacción, suma el stock y fija el
     * costo (último precio de compra) de cada producto. Si algún producto no
     * existe no se modifica nada.
     */
    createAndReceiveStock(data: NewPurchase): Promise<CreatePurchaseResult>;
    findByIdWithProducts(id: string): Promise<PurchaseWithProducts | null>;
    findPaginated(
        filters: PurchaseFilters,
        page: number,
        limit: number
    ): Promise<{ items: IPurchase[]; total: number }>;
}
