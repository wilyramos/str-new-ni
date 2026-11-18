// File: backend/src/modules/sale/repositories/sale.repository.ts
import mongoose, { ClientSession, Types } from 'mongoose';
import Product from '../../../models/product.model';
import { CashShift } from '../../../models/cash.model';
import { ISale, PaymentMethod, ReceiptCounter, Sale, SaleStatus, nextReceiptNumber } from '../../../models/sale.model';
import {
    DateRange,
    ISaleRepository,
    NewSale,
    SaleHistoryFilter,
    SalesPeriodRow,
    SalesSummary,
    SellableProduct,
    ShiftCashDelta,
    TopProductRow,
    VendorRow,
} from './sale.repository.interface';

const HISTORY_POPULATE = [
    { path: 'employee', select: 'nombre' },
    { path: 'customer', select: 'nombre' },
];

const toObjectId = (id: string) => new Types.ObjectId(id);

export class SaleRepository implements ISaleRepository {
    async withTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T> {
        const session = await mongoose.startSession();
        try {
            let result!: T;
            await session.withTransaction(async () => {
                result = await work(session);
            });
            return result;
        } finally {
            await session.endSession();
        }
    }

    async findOpenShiftId(session?: ClientSession): Promise<string | null> {
        const shift = await CashShift.findOne({ status: 'OPEN' }).select('_id').session(session ?? null).lean();
        return shift ? String(shift._id) : null;
    }

    async isShiftOpen(shiftId: string, session?: ClientSession): Promise<boolean> {
        return !!(await CashShift.exists({ _id: shiftId, status: 'OPEN' }).session(session ?? null));
    }

    async adjustShiftCash(shiftId: string, delta: ShiftCashDelta, session?: ClientSession): Promise<void> {
        const inc: Record<string, number> = { expectedBalance: delta.expectedBalance };
        if (delta.salesCash) inc.totalSalesCash = delta.salesCash;
        await CashShift.updateOne({ _id: shiftId }, { $inc: inc }, { session });
    }

    async findSellableProduct(productId: string, session?: ClientSession): Promise<SellableProduct | null> {
        return await Product.findOne({ _id: productId, deletedAt: null })
            .select('nombre precio costo stock variants')
            .session(session ?? null)
            .lean<SellableProduct>();
    }

    async decrementStock(productId: string, variantId: string | undefined, quantity: number, session?: ClientSession): Promise<boolean> {
        const result = variantId
            ? await Product.updateOne(
                  { _id: productId, deletedAt: null, variants: { $elemMatch: { _id: toObjectId(variantId), stock: { $gte: quantity } } } },
                  { $inc: { 'variants.$.stock': -quantity, stock: -quantity } },
                  { session }
              )
            : await Product.updateOne(
                  { _id: productId, deletedAt: null, stock: { $gte: quantity } },
                  { $inc: { stock: -quantity } },
                  { session }
              );
        return result.modifiedCount === 1;
    }

    async incrementStock(productId: string, variantId: string | undefined, quantity: number, session?: ClientSession): Promise<void> {
        if (variantId) {
            await Product.updateOne(
                { _id: productId, 'variants._id': toObjectId(variantId) },
                { $inc: { 'variants.$.stock': quantity, stock: quantity } },
                { session }
            );
        } else {
            await Product.updateOne({ _id: productId }, { $inc: { stock: quantity } }, { session });
        }
    }

    async createSale(data: NewSale, session?: ClientSession): Promise<ISale> {
        const [sale] = await Sale.create([data], { session });
        return sale.toObject();
    }

    async findSaleById(id: string, session?: ClientSession): Promise<ISale | null> {
        return await Sale.findById(id).session(session ?? null).lean<ISale>();
    }

    async findSaleDetailById(id: string): Promise<ISale | null> {
        return await Sale.findById(id)
            .populate('employee', 'nombre')
            .populate('items.product', 'nombre imagenes variants')
            .lean<ISale>();
    }

    async findQuotes(): Promise<ISale[]> {
        return await Sale.find({ status: SaleStatus.QUOTE })
            .sort({ createdAt: -1 })
            .populate('employee', 'nombre')
            .lean<ISale[]>();
    }

    async findHistory(filter: SaleHistoryFilter, skip: number, limit: number): Promise<ISale[]> {
        return await Sale.find(this.toHistoryQuery(filter))
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate(HISTORY_POPULATE)
            .lean<ISale[]>();
    }

    async countHistory(filter: SaleHistoryFilter): Promise<number> {
        return await Sale.countDocuments(this.toHistoryQuery(filter));
    }

    async sumHistory(filter: SaleHistoryFilter): Promise<number> {
        const [result] = await Sale.aggregate<{ total: number }>([
            { $match: this.toHistoryQuery(filter) },
            { $group: { _id: null, total: { $sum: '$totalPrice' } } },
        ]);
        return result?.total ?? 0;
    }

    async findForExport(filter: SaleHistoryFilter, limit: number): Promise<ISale[]> {
        return await Sale.find(this.toHistoryQuery(filter))
            .sort({ createdAt: -1 })
            .limit(limit)
            .populate(HISTORY_POPULATE)
            .lean<ISale[]>();
    }

    async convertQuote(
        id: string,
        data: { employee: string; paymentMethod?: PaymentMethod; receiptNumber: string },
        session?: ClientSession
    ): Promise<boolean> {
        const result = await Sale.updateOne(
            { _id: id, status: SaleStatus.QUOTE },
            {
                $set: {
                    status: SaleStatus.COMPLETED,
                    isQuote: false,
                    employee: toObjectId(data.employee),
                    receiptNumber: data.receiptNumber,
                    ...(data.paymentMethod && { paymentMethod: data.paymentMethod }),
                },
                $push: { statusHistory: { status: SaleStatus.COMPLETED, changedAt: new Date(), reason: 'Proforma convertida en venta' } },
            },
            { session }
        );
        return result.modifiedCount === 1;
    }

    async markRefunded(id: string, reason: string, session?: ClientSession): Promise<boolean> {
        const result = await Sale.updateOne(
            { _id: id, status: { $nin: [SaleStatus.QUOTE, SaleStatus.REFUNDED, SaleStatus.CANCELED] } },
            {
                $set: { status: SaleStatus.REFUNDED },
                $push: { statusHistory: { status: SaleStatus.REFUNDED, changedAt: new Date(), reason } },
            },
            { session }
        );
        return result.modifiedCount === 1;
    }

    nextReceiptNumber(counter: ReceiptCounter, session?: ClientSession): Promise<string> {
        return nextReceiptNumber(counter, session);
    }

    async salesByPeriod(range: DateRange, dateFormat: string): Promise<SalesPeriodRow[]> {
        return await Sale.aggregate<SalesPeriodRow>([
            { $match: { createdAt: { $gte: range.from, $lte: range.to }, status: SaleStatus.COMPLETED } },
            {
                $group: {
                    _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
                    ventas: { $sum: '$totalPrice' },
                    cantidadVentas: { $sum: 1 },
                    unidadesVendidas: { $sum: { $sum: '$items.quantity' } },
                },
            },
            { $project: { _id: 0, label: '$_id', ventas: 1, cantidadVentas: 1, unidadesVendidas: 1 } },
            { $sort: { label: 1 } },
        ]);
    }

    async salesSummary(range: DateRange): Promise<SalesSummary> {
        const match = { $match: { createdAt: { $gte: range.from, $lte: range.to }, status: SaleStatus.COMPLETED } };

        const [totals] = await Sale.aggregate<{ totalSales: number; numberSales: number }>([
            match,
            { $group: { _id: null, totalSales: { $sum: '$totalPrice' }, numberSales: { $sum: 1 } } },
        ]);

        const [units] = await Sale.aggregate<{ totalUnitsSold: number; totalCost: number }>([
            match,
            { $unwind: '$items' },
            {
                $group: {
                    _id: null,
                    totalUnitsSold: { $sum: '$items.quantity' },
                    totalCost: { $sum: { $multiply: ['$items.quantity', { $ifNull: ['$items.cost', '$items.price'] }] } },
                },
            },
        ]);

        const totalSales = totals?.totalSales ?? 0;
        return {
            totalSales,
            numberSales: totals?.numberSales ?? 0,
            totalUnitsSold: units?.totalUnitsSold ?? 0,
            margin: totalSales - (units?.totalCost ?? 0),
        };
    }

    async topProducts(range: DateRange, limit: number): Promise<TopProductRow[]> {
        return await Sale.aggregate<TopProductRow>([
            { $match: { createdAt: { $gte: range.from, $lte: range.to }, status: SaleStatus.COMPLETED } },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.product',
                    totalQuantity: { $sum: '$items.quantity' },
                    totalSales: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
                    totalCost: { $sum: { $multiply: ['$items.quantity', '$items.cost'] } },
                },
            },
            { $addFields: { margin: { $subtract: ['$totalSales', '$totalCost'] } } },
            { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
            { $unwind: '$product' },
            {
                $project: {
                    _id: 0,
                    productId: '$_id',
                    nombre: '$product.nombre',
                    totalQuantity: 1,
                    totalSales: 1,
                    margin: 1,
                },
            },
            { $sort: { totalQuantity: -1 } },
            { $limit: limit },
        ]);
    }

    async vendorReport(range: DateRange): Promise<VendorRow[]> {
        return await Sale.aggregate<VendorRow>([
            { $match: { createdAt: { $gte: range.from, $lte: range.to }, status: SaleStatus.COMPLETED } },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$employee',
                    totalUnits: { $sum: '$items.quantity' },
                    totalSales: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
                    totalCost: { $sum: { $multiply: ['$items.quantity', '$items.cost'] } },
                    salesSet: { $addToSet: '$_id' },
                },
            },
            {
                $addFields: {
                    numSales: { $size: '$salesSet' },
                    margin: { $subtract: ['$totalSales', '$totalCost'] },
                },
            },
            { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'employee' } },
            { $unwind: '$employee' },
            {
                $project: {
                    _id: 0,
                    employeeId: '$_id',
                    nombre: '$employee.nombre',
                    numSales: 1,
                    totalUnits: 1,
                    totalSales: 1,
                    margin: 1,
                },
            },
            { $sort: { totalSales: -1 } },
        ]);
    }

    private toHistoryQuery(filter: SaleHistoryFilter): Record<string, unknown> {
        const query: Record<string, unknown> = { status: { $ne: SaleStatus.QUOTE } };

        if (filter.status) query.status = filter.status;
        if (filter.cashShiftId) query.cashShiftId = toObjectId(filter.cashShiftId);

        if (filter.search) {
            const pattern = { $regex: filter.search, $options: 'i' };
            query.$or = [
                { receiptNumber: pattern },
                { 'customerSnapshot.nombre': pattern },
                { 'customerSnapshot.numeroDocumento': pattern },
            ];
        }

        if (filter.from || filter.to) {
            const createdAt: Record<string, Date> = {};
            if (filter.from) createdAt.$gte = filter.from;
            if (filter.to) createdAt.$lte = filter.to;
            query.createdAt = createdAt;
        }

        return query;
    }
}
