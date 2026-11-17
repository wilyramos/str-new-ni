// File: backend/src/modules/cash/repositories/cash.repository.interface.ts
import { ICashMovement, ICashShift, CashMovementType } from '../cash.model';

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

export interface ICashRepository {
    /** Turno abierto actual (con el nombre de quien lo abrió), o null. */
    findOpenShift(): Promise<ICashShift | null>;
    findShiftById(id: string): Promise<ICashShift | null>;
    /** Igual que findShiftById, con el nombre de quien lo abrió. */
    findShiftByIdWithOperator(id: string): Promise<ICashShift | null>;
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
