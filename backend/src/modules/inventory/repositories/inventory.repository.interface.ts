// File: backend/src/modules/inventory/repositories/inventory.repository.interface.ts
import { Types } from 'mongoose';
import { IInventoryLog, InventoryLogType, InventoryLogWithProduct } from '../../../models/inventory.model';

export interface InventoryVariant {
    _id: Types.ObjectId;
    nombre?: string;
    precio?: number;
    stock?: number;
    sku?: string;
    barcode?: string;
    imagenes?: string[];
    atributos?: Record<string, string>;
}

/** Campos del producto que necesita el listado de inventario. */
export interface InventoryProduct {
    _id: Types.ObjectId;
    nombre: string;
    sku?: string;
    barcode?: string;
    stock?: number;
    precio?: number;
    imagenes?: string[];
    isActive: boolean;
    variants?: InventoryVariant[];
}

export type StockUpdateResult =
    | { status: 'updated'; previousStock: number }
    | { status: 'product_not_found' }
    | { status: 'variant_not_found' };

export interface CreateInventoryLogData {
    productId: string;
    variantId?: string;
    type: InventoryLogType;
    quantityChange: number;
    previousStock: number;
    newStock: number;
    reason: string;
    actionBy: string;
}

export interface IInventoryRepository {
    /** Productos no eliminados; `search` filtra por nombre, SKU o código de barras. */
    findProducts(search?: string): Promise<InventoryProduct[]>;
    /**
     * Fija el stock del producto (o de una variante) y devuelve el valor anterior.
     * La lectura del valor previo y la escritura son una sola operación atómica.
     */
    setStock(productId: string, variantId: string | undefined, newStock: number): Promise<StockUpdateResult>;
    createLog(data: CreateInventoryLogData): Promise<IInventoryLog>;
    findLogs(productId: string | undefined, limit: number): Promise<InventoryLogWithProduct[]>;
}
