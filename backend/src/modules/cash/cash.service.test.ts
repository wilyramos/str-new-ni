// File: backend/src/modules/cash/cash.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { CashMovementType, CashShiftWithOperator, ICashMovement, ICashShift } from '../../models/cash.model';
import { CashService } from './cash.service';
import { CloseShiftData, ICashRepository, ShiftSaleTotal } from './repositories/cash.repository.interface';

/** Repositorio en memoria: mismas garantías que el real, sin base de datos. */
class InMemoryCashRepository implements ICashRepository {
    shifts: ICashShift[] = [];
    movements: ICashMovement[] = [];
    sales = new Map<string, ShiftSaleTotal[]>();

    private withOperator(shift: ICashShift): CashShiftWithOperator {
        return { ...shift, openedBy: { _id: shift.openedBy, nombre: 'Operador' } };
    }

    private find(id: string) {
        return this.shifts.find((s) => String(s._id) === id) ?? null;
    }

    async findOpenShift() {
        const open = this.shifts.find((s) => s.status === 'OPEN');
        return open ? this.withOperator(open) : null;
    }

    async findShiftById(id: string) {
        const shift = this.find(id);
        return shift ? { ...shift } : null;
    }

    async findShiftByIdWithOperator(id: string) {
        const shift = this.find(id);
        return shift ? this.withOperator(shift) : null;
    }

    async createShift(openedBy: string, initialBalance: number) {
        const shift: ICashShift = {
            _id: new Types.ObjectId(),
            openedBy: new Types.ObjectId(openedBy),
            status: 'OPEN',
            openingDate: new Date(),
            initialBalance,
            totalSalesCash: 0,
            totalIncomes: 0,
            totalExpenses: 0,
            expectedBalance: initialBalance,
        };
        this.shifts.push(shift);
        return { ...shift };
    }

    async registerMovement(shiftId: string, type: CashMovementType, amount: number, reason: string) {
        const shift = this.find(shiftId);
        if (!shift || shift.status !== 'OPEN') return null;

        if (type === 'INCOME') {
            shift.totalIncomes += amount;
            shift.expectedBalance += amount;
        } else {
            shift.totalExpenses += amount;
            shift.expectedBalance -= amount;
        }
        this.movements.push({
            _id: new Types.ObjectId(),
            shiftId: shift._id,
            type,
            amount,
            reason,
            createdAt: new Date(),
        });
        return { ...shift };
    }

    async closeShift(shiftId: string, data: CloseShiftData) {
        const shift = this.find(shiftId);
        if (!shift || shift.status !== 'OPEN') return null;

        Object.assign(shift, {
            status: 'CLOSED',
            realBalance: data.realBalance,
            difference: data.difference,
            closedBy: new Types.ObjectId(data.closedBy),
            closingDate: new Date(),
            notes: data.notes,
        });
        return { ...shift };
    }

    async findMovementsByShift(shiftId: string) {
        return this.movements.filter((m) => String(m.shiftId) === shiftId);
    }

    async findSaleTotalsByShift(shiftId: string) {
        return this.sales.get(shiftId) ?? [];
    }
}

const expectAppError = async (promise: Promise<unknown>, statusCode: number) => {
    const error = await promise.then(
        () => null,
        (e) => e
    );
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(statusCode);
};

describe('CashService', () => {
    const userId = new Types.ObjectId().toString();
    const otherUserId = new Types.ObjectId().toString();
    const unknownId = new Types.ObjectId().toString();

    let repository: InMemoryCashRepository;
    let service: CashService;

    beforeEach(() => {
        repository = new InMemoryCashRepository();
        service = new CashService(repository);
    });

    describe('getStatus', () => {
        it('indica que no hay caja abierta', async () => {
            expect(await service.getStatus()).toEqual({ isOpen: false, shift: null });
        });

        it('devuelve el turno abierto', async () => {
            const shift = await service.openShift(userId, 100);
            const status = await service.getStatus();

            expect(status.isOpen).toBe(true);
            expect(String(status.shift?._id)).toBe(String(shift._id));
        });
    });

    describe('openShift', () => {
        it('abre un turno con el saldo esperado igual al inicial', async () => {
            const shift = await service.openShift(userId, 150);

            expect(shift.status).toBe('OPEN');
            expect(shift.initialBalance).toBe(150);
            expect(shift.expectedBalance).toBe(150);
            expect(String(shift.openedBy)).toBe(userId);
        });

        it('rechaza abrir si ya hay una caja abierta (409)', async () => {
            await service.openShift(userId, 100);
            await expectAppError(service.openShift(otherUserId, 50), 409);
            expect(repository.shifts).toHaveLength(1);
        });
    });

    describe('addMovement', () => {
        it('un ingreso suma al saldo esperado', async () => {
            const { _id } = await service.openShift(userId, 100);
            const shift = await service.addMovement({ shiftId: String(_id), type: 'INCOME', amount: 30, reason: 'Sencillo' });

            expect(shift.totalIncomes).toBe(30);
            expect(shift.expectedBalance).toBe(130);
        });

        it('un egreso resta del saldo esperado', async () => {
            const { _id } = await service.openShift(userId, 100);
            const shift = await service.addMovement({ shiftId: String(_id), type: 'EXPENSE', amount: 20, reason: 'Taxi' });

            expect(shift.totalExpenses).toBe(20);
            expect(shift.expectedBalance).toBe(80);
        });

        it('rechaza movimientos en un turno inexistente (400)', async () => {
            await expectAppError(
                service.addMovement({ shiftId: unknownId, type: 'INCOME', amount: 5, reason: 'x' }),
                400
            );
        });

        it('rechaza movimientos en un turno cerrado (400)', async () => {
            const { _id } = await service.openShift(userId, 100);
            await service.closeShift(userId, { shiftId: String(_id), realBalance: 100 });

            await expectAppError(
                service.addMovement({ shiftId: String(_id), type: 'INCOME', amount: 5, reason: 'x' }),
                400
            );
            expect(repository.movements).toHaveLength(0);
        });
    });

    describe('closeShift', () => {
        it('cierra el turno y registra la diferencia contra el saldo esperado', async () => {
            const { _id } = await service.openShift(userId, 100);
            await service.addMovement({ shiftId: String(_id), type: 'INCOME', amount: 20, reason: 'Sencillo' });

            const closed = await service.closeShift(otherUserId, { shiftId: String(_id), realBalance: 115, notes: 'Faltan 5' });

            expect(closed.status).toBe('CLOSED');
            expect(closed.realBalance).toBe(115);
            expect(closed.difference).toBe(-5);
            expect(String(closed.closedBy)).toBe(otherUserId);
            expect(closed.notes).toBe('Faltan 5');
        });

        it('rechaza un turno inexistente (404)', async () => {
            await expectAppError(service.closeShift(userId, { shiftId: unknownId, realBalance: 0 }), 404);
        });

        it('rechaza cerrar dos veces (400)', async () => {
            const { _id } = await service.openShift(userId, 100);
            await service.closeShift(userId, { shiftId: String(_id), realBalance: 100 });

            await expectAppError(service.closeShift(userId, { shiftId: String(_id), realBalance: 100 }), 400);
        });

        it('rechaza si otro usuario lo cerró entre la lectura y la escritura (400)', async () => {
            const { _id } = await service.openShift(userId, 100);
            // Simula la carrera: la lectura ve el turno abierto, pero la escritura ya no lo encuentra abierto.
            repository.closeShift = async () => null;

            await expectAppError(service.closeShift(userId, { shiftId: String(_id), realBalance: 100 }), 400);
        });
    });

    describe('getClosingSummary', () => {
        it('suma las ventas y las desglosa por método de pago', async () => {
            const { _id } = await service.openShift(userId, 100);
            repository.sales.set(String(_id), [
                { totalPrice: 80, paymentMethod: 'CASH' },
                { totalPrice: 20, paymentMethod: 'CASH' },
                { totalPrice: 40, paymentMethod: 'YAPE' },
            ]);

            const summary = await service.getClosingSummary(String(_id));

            expect(summary.calculatedTotal).toBe(140);
            expect(summary.salesCount).toBe(3);
            expect(summary.breakdown).toEqual({ CASH: 100, CARD: 0, YAPE: 40, PLIN: 0, TRANSFER: 0 });
            expect(summary.shift.openedBy?.nombre).toBe('Operador');
        });

        it('un método de pago desconocido cuenta en el total pero no en el desglose', async () => {
            const { _id } = await service.openShift(userId, 0);
            repository.sales.set(String(_id), [{ totalPrice: 50, paymentMethod: 'CRYPTO' }]);

            const summary = await service.getClosingSummary(String(_id));

            expect(summary.calculatedTotal).toBe(50);
            expect(Object.values(summary.breakdown).every((amount) => amount === 0)).toBe(true);
        });

        it('sin ventas devuelve ceros', async () => {
            const { _id } = await service.openShift(userId, 0);
            const summary = await service.getClosingSummary(String(_id));

            expect(summary.calculatedTotal).toBe(0);
            expect(summary.salesCount).toBe(0);
        });

        it('rechaza un turno inexistente (404)', async () => {
            await expectAppError(service.getClosingSummary(unknownId), 404);
        });
    });

    describe('getMovements', () => {
        it('devuelve solo los movimientos del turno pedido', async () => {
            const { _id } = await service.openShift(userId, 100);
            await service.addMovement({ shiftId: String(_id), type: 'INCOME', amount: 10, reason: 'a' });
            await service.addMovement({ shiftId: String(_id), type: 'EXPENSE', amount: 5, reason: 'b' });

            expect(await service.getMovements(String(_id))).toHaveLength(2);
            expect(await service.getMovements(unknownId)).toHaveLength(0);
        });
    });
});
