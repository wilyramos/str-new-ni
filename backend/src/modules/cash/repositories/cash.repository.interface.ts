// File: backend/src/modules/cash/repositories/cash.repository.interface.ts
import { CashMovementType, CashShiftWithOperator, ICashMovement, ICashShift } from '../../../models/cash.model';

export interface ShiftSaleTotal {
    totalPrice: number;
    paymentMethod: string;
}

export interface CloseShiftData {
    realBalance: number;
    difference: number;
    closedBy: string;
    notes?: string;
}

// Todos los métodos devuelven objetos planos, nunca documentos de Mongoose.
export interface ICashRepository {
    /** Turno abierto actual, o null. */
    findOpenShift(): Promise<CashShiftWithOperator | null>;
    findShiftById(id: string): Promise<ICashShift | null>;
    findShiftByIdWithOperator(id: string): Promise<CashShiftWithOperator | null>;
    createShift(openedBy: string, initialBalance: number): Promise<ICashShift>;
    /**
     * Registra el movimiento y ajusta los totales del turno de forma atómica.
     * Devuelve null si el turno no existe o ya está cerrado.
     */
    registerMovement(
        shiftId: string,
        type: CashMovementType,
        amount: number,
        reason: string
    ): Promise<ICashShift | null>;
    /** Cierra el turno solo si sigue abierto. Devuelve null si no lo estaba. */
    closeShift(shiftId: string, data: CloseShiftData): Promise<ICashShift | null>;
    findMovementsByShift(shiftId: string): Promise<ICashMovement[]>;
    /** Ventas reales del turno (excluye proformas). */
    findSaleTotalsByShift(shiftId: string): Promise<ShiftSaleTotal[]>;
}
