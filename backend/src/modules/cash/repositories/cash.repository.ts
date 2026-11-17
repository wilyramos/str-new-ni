// File: backend/src/modules/cash/repositories/cash.repository.ts
import mongoose from 'mongoose';
import { Sale, SaleStatus } from '../../../models/Sale';
import { CashMovement, CashShift, ICashMovement, ICashShift, CashMovementType } from '../cash.model';
import { CloseShiftData, ICashRepository, ShiftSaleTotal } from './cash.repository.interface';

export class CashRepository implements ICashRepository {
    async findOpenShift(): Promise<ICashShift | null> {
        return await CashShift.findOne({ status: 'OPEN' }).populate('openedBy', 'nombre');
    }

    async findShiftById(id: string): Promise<ICashShift | null> {
        return await CashShift.findById(id);
    }

    async findShiftByIdWithOperator(id: string): Promise<ICashShift | null> {
        return await CashShift.findById(id).populate('openedBy', 'nombre');
    }

    async createShift(openedBy: string, initialBalance: number): Promise<ICashShift> {
        return await CashShift.create({
            openedBy,
            initialBalance,
            expectedBalance: initialBalance,
        });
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
                );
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
        );
    }

    async findMovementsByShift(shiftId: string): Promise<ICashMovement[]> {
        return await CashMovement.find({ shiftId }).sort({ createdAt: -1 });
    }

    async findSaleTotalsByShift(shiftId: string): Promise<ShiftSaleTotal[]> {
        return await Sale.find({ cashShiftId: shiftId, status: { $ne: SaleStatus.QUOTE } })
            .select('totalPrice paymentMethod')
            .lean<ShiftSaleTotal[]>();
    }
}
