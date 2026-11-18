// File: backend/src/modules/purchase/repositories/purchase.repository.ts
import mongoose from 'mongoose';
import Product from '../../../models/product.model';
import { escapeRegex } from '../../../utils/regex';
import { IPurchase, Purchase, PurchaseWithProducts } from '../../../models/purchase.model';
import {
    CreatePurchaseResult,
    IPurchaseRepository,
    NewPurchase,
    PurchaseFilters,
} from './purchase.repository.interface';

/** Señal interna para abortar la transacción cuando falta un producto. */
class ProductNotFound extends Error {
    constructor(public readonly productId: string) {
        super(`Producto no encontrado: ${productId}`);
    }
}

export class PurchaseRepository implements IPurchaseRepository {
    async createAndReceiveStock(data: NewPurchase): Promise<CreatePurchaseResult> {
        const session = await mongoose.startSession();
        try {
            const purchase = await session.withTransaction(async () => {
                for (const item of data.items) {
                    // Pipeline para tolerar productos con stock null o sin definir.
                    const result = await Product.updateOne(
                        { _id: item.productId },
                        [
                            {
                                $set: {
                                    stock: { $add: [{ $ifNull: ['$stock', 0] }, item.quantity] },
                                    costo: item.priceUnit,
                                },
                            },
                        ],
                        { session }
                    );
                    if (result.matchedCount === 0) throw new ProductNotFound(item.productId);
                }

                const [created] = await Purchase.create([data], { session });
                return created.toObject<IPurchase>();
            });

            return { status: 'created', purchase };
        } catch (error) {
            if (error instanceof ProductNotFound) {
                return { status: 'product_not_found', productId: error.productId };
            }
            throw error;
        } finally {
            await session.endSession();
        }
    }

    async findByIdWithProducts(id: string): Promise<PurchaseWithProducts | null> {
        return await Purchase.findById(id)
            .populate('items.productId', 'nombre sku barcode imagenes')
            .lean<PurchaseWithProducts>();
    }

    async findPaginated(
        filters: PurchaseFilters,
        page: number,
        limit: number
    ): Promise<{ items: IPurchase[]; total: number }> {
        const query: Record<string, unknown> = {};

        if (filters.numeroCompra !== undefined) query.numeroCompra = filters.numeroCompra;
        if (filters.proveedor) query.proveedor = { $regex: escapeRegex(filters.proveedor), $options: 'i' };
        if (filters.createdBetween) {
            query.createdAt = { $gte: filters.createdBetween.from, $lte: filters.createdBetween.to };
        }

        const [items, total] = await Promise.all([
            Purchase.find(query)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean<IPurchase[]>(),
            Purchase.countDocuments(query),
        ]);

        return { items, total };
    }
}
