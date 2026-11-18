// File: backend/src/modules/purchase/purchase.service.ts
// Compras a proveedores: registran el ingreso de mercadería y actualizan stock y costo.

import { AppError } from '../../utils/app-error';
import { CreatePurchaseDto, GetPurchasesQuery } from './purchase.schema';
import { IPurchaseRepository, PurchaseFilters } from './repositories/purchase.repository.interface';

export class PurchaseService {
    constructor(private readonly purchaseRepository: IPurchaseRepository) { }

    async createPurchase({ proveedor, items }: CreatePurchaseDto) {
        // Los totales siempre se calculan en el servidor.
        const pricedItems = items.map((item) => ({
            ...item,
            totalPrice: item.quantity * item.priceUnit,
        }));
        const total = pricedItems.reduce((sum, item) => sum + item.totalPrice, 0);

        const result = await this.purchaseRepository.createAndReceiveStock({
            proveedor,
            items: pricedItems,
            total,
        });

        if (result.status === 'product_not_found') {
            throw new AppError(`Producto no encontrado: ${result.productId}`, 404);
        }

        return result.purchase;
    }

    async getPurchaseById(id: string) {
        const purchase = await this.purchaseRepository.findByIdWithProducts(id);
        if (!purchase) throw new AppError('Compra no encontrada', 404);
        return purchase;
    }

    async getPurchases({ page, limit, numeroCompra, proveedor, fecha }: GetPurchasesQuery) {
        const filters: PurchaseFilters = { numeroCompra, proveedor };
        if (fecha) filters.createdBetween = this.dayRange(fecha);

        const { items, total } = await this.purchaseRepository.findPaginated(filters, page, limit);
        return { items, total, page, limit };
    }

    /** Rango del día completo (hora local del servidor) para una fecha AAAA-MM-DD. */
    private dayRange(date: string): { from: Date; to: Date } {
        const [year, month, day] = date.split('-').map(Number);
        return {
            from: new Date(year, month - 1, day, 0, 0, 0, 0),
            to: new Date(year, month - 1, day, 23, 59, 59, 999),
        };
    }
}
