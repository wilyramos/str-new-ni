// File: backend/src/modules/inventory/repositories/inventory.repository.ts
import { Types } from 'mongoose';
import Product from '../../../models/product.model';
import { escapeRegex } from '../../../utils/regex';
import { IInventoryLog, InventoryLog, InventoryLogWithProduct } from '../../../models/inventory.model';
import {
    CreateInventoryLogData,
    IInventoryRepository,
    InventoryProduct,
    StockUpdateResult,
} from './inventory.repository.interface';


export class InventoryRepository implements IInventoryRepository {
    async findProducts(search?: string): Promise<InventoryProduct[]> {
        const query: Record<string, unknown> = { deletedAt: null };

        if (search) {
            const pattern = { $regex: escapeRegex(search), $options: 'i' };
            query.$or = [
                { nombre: pattern },
                { sku: pattern },
                { barcode: pattern },
                { 'variants.sku': pattern },
                { 'variants.barcode': pattern },
            ];
        }

        return await Product.find(query)
            .select('nombre sku barcode stock precio imagenes variants isActive')
            .lean<InventoryProduct[]>();
    }

    async setStock(
        productId: string,
        variantId: string | undefined,
        newStock: number
    ): Promise<StockUpdateResult> {
        const activeProduct = { _id: productId, deletedAt: null };

        // { new: false } devuelve el documento previo a la escritura: de ahí sale el stock anterior.
        if (!variantId) {
            const previous = await Product.findOneAndUpdate(
                activeProduct,
                { $set: { stock: newStock } },
                { new: false }
            )
                .select('stock')
                .lean<{ stock?: number }>();

            if (!previous) return { status: 'product_not_found' };
            return { status: 'updated', previousStock: previous.stock ?? 0 };
        }

        const previous = await Product.findOneAndUpdate(
            { ...activeProduct, 'variants._id': variantId },
            { $set: { 'variants.$.stock': newStock } },
            { new: false }
        )
            .select('variants._id variants.stock')
            .lean<{ variants?: { _id: Types.ObjectId; stock?: number }[] }>();

        if (!previous) {
            const productExists = await Product.exists(activeProduct);
            return { status: productExists ? 'variant_not_found' : 'product_not_found' };
        }

        const variant = previous.variants?.find((v) => String(v._id) === variantId);
        return { status: 'updated', previousStock: variant?.stock ?? 0 };
    }

    async createLog(data: CreateInventoryLogData): Promise<IInventoryLog> {
        const log = await InventoryLog.create(data);
        return log.toObject<IInventoryLog>();
    }

    async findLogs(productId: string | undefined, limit: number): Promise<InventoryLogWithProduct[]> {
        return await InventoryLog.find(productId ? { productId } : {})
            .populate('productId', 'nombre sku')
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean<InventoryLogWithProduct[]>();
    }
}
