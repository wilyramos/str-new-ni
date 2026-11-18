// File: backend/src/modules/inventory/inventory.service.ts
// Listado de inventario (una fila por producto simple o por variante) y ajustes manuales de stock.

import { AppError } from '../../utils/app-error';
import { AdjustStockDto, GetInventoryQuery, InventoryFilter } from './inventory.schema';
import {
    IInventoryRepository,
    InventoryProduct,
    InventoryVariant,
} from './repositories/inventory.repository.interface';

/** Stock igual o menor a este valor se considera "bajo". */
export const LOW_STOCK_THRESHOLD = 5;

const DEFAULT_ADJUSTMENT_REASON = 'Ajuste manual de inventario en panel administrativo';

export interface InventoryItem {
    productId: InventoryProduct['_id'];
    variantId: InventoryVariant['_id'] | null;
    nombre: string;
    sku: string;
    barcode: string;
    stock: number;
    price: number;
    imagen: string | null;
    isActive: boolean;
    hasVariants: boolean;
}

export class InventoryService {
    constructor(private readonly inventoryRepository: IInventoryRepository) { }

    async getInventory({ search, filter, page, limit }: GetInventoryQuery) {
        const products = await this.inventoryRepository.findProducts(search);

        const items = products
            .flatMap((product) => this.toInventoryItems(product))
            .filter((item) => this.matchesFilter(item.stock, filter));

        // La paginación es sobre filas (variantes), no sobre productos, por eso se hace en memoria.
        const start = (page - 1) * limit;

        return {
            items: items.slice(start, start + limit),
            total: items.length,
            page,
            limit,
        };
    }

    /** Fija el stock de un producto o variante y deja registro de auditoría. */
    async adjustStock(dto: AdjustStockDto, actionBy: string) {
        const { productId, newStock } = dto;
        const variantId = dto.variantId ?? undefined;

        const result = await this.inventoryRepository.setStock(productId, variantId, newStock);

        if (result.status === 'product_not_found') {
            throw new AppError('Producto no encontrado o deshabilitado.', 404);
        }
        if (result.status === 'variant_not_found') {
            throw new AppError('La variante de producto especificada no existe.', 404);
        }

        const { previousStock } = result;
        const quantityChange = newStock - previousStock;

        const log = await this.inventoryRepository.createLog({
            productId,
            variantId,
            type: 'adjustment',
            quantityChange,
            previousStock,
            newStock,
            reason: dto.reason || DEFAULT_ADJUSTMENT_REASON,
            actionBy,
        });

        return {
            productId,
            variantId: variantId ?? null,
            previousStock,
            newStock,
            quantityChange,
            log,
        };
    }

    async getInventoryLogs(productId: string | undefined, limit: number) {
        return await this.inventoryRepository.findLogs(productId, limit);
    }

    // ── Helpers ──────────────────────────────────────────────────────────

    private matchesFilter(stock: number, filter: InventoryFilter): boolean {
        if (filter === 'low') return stock <= LOW_STOCK_THRESHOLD;
        if (filter === 'out') return stock <= 0;
        return true;
    }

    /** Un producto con variantes genera una fila por variante; uno simple, una sola fila. */
    private toInventoryItems(product: InventoryProduct): InventoryItem[] {
        if (!product.variants?.length) {
            return [
                {
                    productId: product._id,
                    variantId: null,
                    nombre: product.nombre,
                    sku: product.sku || 'SIN SKU',
                    barcode: product.barcode || '',
                    stock: product.stock ?? 0,
                    price: product.precio ?? 0,
                    imagen: product.imagenes?.[0] || null,
                    isActive: product.isActive,
                    hasVariants: false,
                },
            ];
        }

        return product.variants.map((variant) => {
            const attributesText = Object.values(variant.atributos ?? {}).join(' / ');

            return {
                productId: product._id,
                variantId: variant._id,
                nombre: attributesText
                    ? `${product.nombre} — ${attributesText}`
                    : variant.nombre || product.nombre,
                sku: variant.sku || product.sku || 'SIN SKU',
                barcode: variant.barcode || product.barcode || '',
                stock: variant.stock ?? 0,
                price: variant.precio ?? product.precio ?? 0,
                imagen: variant.imagenes?.[0] || product.imagenes?.[0] || null,
                isActive: product.isActive,
                hasVariants: true,
            };
        });
    }
}
