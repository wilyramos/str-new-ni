// File: backend/src/modules/cash/cash.service.ts
// Reglas de negocio de los turnos de caja: apertura, movimientos, arqueo y cierre.

import { AppError } from '../../utils/app-error';
import { ICashRepository } from './repositories/cash.repository.interface';
import { AddMovementDto, CloseShiftDto } from './cash.schema';

const PAYMENT_METHODS = ['CASH', 'CARD', 'YAPE', 'PLIN', 'TRANSFER'] as const;
type PaymentBreakdown = Record<(typeof PAYMENT_METHODS)[number], number>;

export class CashService {
    constructor(private readonly cashRepository: ICashRepository) { }

    async getStatus() {
        const shift = await this.cashRepository.findOpenShift();
        return { isOpen: !!shift, shift };
    }

    async openShift(userId: string, initialBalance: number) {
        const existing = await this.cashRepository.findOpenShift();
        if (existing) throw new AppError('Ya existe una caja abierta.', 409);

        return await this.cashRepository.createShift(userId, initialBalance);
    }

    /** Registra un ingreso o egreso manual en un turno abierto. */
    async addMovement({ shiftId, type, amount, reason }: AddMovementDto) {
        const shift = await this.cashRepository.registerMovement(shiftId, type, amount, reason);
        if (!shift) throw new AppError('El turno de caja no existe o ya está cerrado.', 400);
        return shift;
    }

    /** Cierra el turno y registra la diferencia entre el saldo real y el esperado. */
    async closeShift(userId: string, { shiftId, realBalance, notes }: CloseShiftDto) {
        const shift = await this.cashRepository.findShiftById(shiftId);
        if (!shift) throw new AppError('Turno de caja no encontrado.', 404);
        if (shift.status === 'CLOSED') throw new AppError('El turno de caja ya está cerrado.', 400);

        const closed = await this.cashRepository.closeShift(shiftId, {
            realBalance,
            difference: realBalance - shift.expectedBalance,
            closedBy: userId,
            notes,
        });
        // Otro usuario lo cerró entre la lectura y la escritura.
        if (!closed) throw new AppError('El turno de caja ya está cerrado.', 400);

        return closed;
    }

    /** Resumen para el arqueo: totales de ventas reales y desglose por método de pago. */
    async getClosingSummary(shiftId: string) {
        const shift = await this.cashRepository.findShiftByIdWithOperator(shiftId);
        if (!shift) throw new AppError('Turno de caja no encontrado.', 404);

        const sales = await this.cashRepository.findSaleTotalsByShift(shiftId);

        const breakdown = Object.fromEntries(PAYMENT_METHODS.map((m) => [m, 0])) as PaymentBreakdown;
        let calculatedTotal = 0;

        for (const sale of sales) {
            calculatedTotal += sale.totalPrice;
            if (sale.paymentMethod in breakdown) {
                breakdown[sale.paymentMethod as keyof PaymentBreakdown] += sale.totalPrice;
            }
        }

        return { shift, calculatedTotal, salesCount: sales.length, breakdown };
    }

    async getMovements(shiftId: string) {
        return await this.cashRepository.findMovementsByShift(shiftId);
    }
}
