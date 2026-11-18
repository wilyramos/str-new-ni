// File: backend/src/modules/cash/repositories/cash.repository.ts
import mongoose from 'mongoose';
import { Sale, SaleStatus } from '../../../models/sale.model';
import {
    CashMovement,
    CashMovementType,
    CashOperator,
    CashShift,
    CashShiftWithOperator,
    ICashMovement,
    ICashShift,
} from '../../../models/cash.model';
import { CloseShiftData, ICashRepository, ShiftSaleTotal } from './cash.repository.interface';

export class CashRepository implements ICashRepository {
    async findOpenShift(): Promise<CashShiftWithOperator | null> {
        return await CashShift.findOne({ status: 'OPEN' })
            .populate<{ openedBy: CashOperator | null }>('openedBy', 'nombre')
            .lean<CashShiftWithOperator>();
    }

    async findShiftById(id: string): Promise<ICashShift | null> {
        return await CashShift.findById(id).lean<ICashShift>();
    }

    async findShiftByIdWithOperator(id: string): Promise<CashShiftWithOperator | null> {
        return await CashShift.findById(id)
            .populate<{ openedBy: CashOperator | null }>('openedBy', 'nombre')
            .lean<CashShiftWithOperator>();
    }

    async createShift(openedBy: string, initialBalance: number): Promise<ICashShift> {
        const shift = await CashShift.create({
            openedBy,
            initialBalance,
            expectedBalance: initialBalance,
        });
        return shift.toObject<ICashShift>();
    }

    async registerMovement(
        shiftId: string,
        type: CashMovementType,
        amount: number,
        reason: string
    ): Promise<ICashShift | null> {
        // Saldo esperado = inicial + ventas + ingresos - egresos
        const increments =
            type === 'INCOME'
                ? { totalIncomes: amount, expectedBalance: amount }
                : { totalExpenses: amount, expectedBalance: -amount };

        const session = await mongoose.startSession();
        try {
            return await session.withTransaction(async () => {
                const updated = await CashShift.findOneAndUpdate(
                    { _id: shiftId, status: 'OPEN' },
                    { $inc: increments },
                    { new: true, session }
                ).lean<ICashShift>();
                if (!updated) return null;

                await CashMovement.create([{ shiftId, type, amount, reason }], { session });
                return updated;
            });
        } finally {
            await session.endSession();
        }
    }

    async closeShift(shiftId: string, data: CloseShiftData): Promise<ICashShift | null> {
        return await CashShift.findOneAndUpdate(
            { _id: shiftId, status: 'OPEN' },
            {
                $set: {
                    status: 'CLOSED',
                    realBalance: data.realBalance,
                    difference: data.difference,
                    closedBy: data.closedBy,
                    closingDate: new Date(),
                    notes: data.notes,
                },
            },
            { new: true }
        ).lean<ICashShift>();
    }

    async findMovementsByShift(shiftId: string): Promise<ICashMovement[]> {
        return await CashMovement.find({ shiftId }).sort({ createdAt: -1 }).lean<ICashMovement[]>();
    }

    async findSaleTotalsByShift(shiftId: string): Promise<ShiftSaleTotal[]> {
        return await Sale.find({ cashShiftId: shiftId, status: { $ne: SaleStatus.QUOTE } })
            .select('totalPrice paymentMethod')
            .lean<ShiftSaleTotal[]>();
    }
}
