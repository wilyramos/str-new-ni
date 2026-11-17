// File: backend/src/modules/cash/cash.model.ts
import mongoose, { Schema, Types } from 'mongoose';

export type CashShiftStatus = 'OPEN' | 'CLOSED';
export type CashMovementType = 'INCOME' | 'EXPENSE';

// Tipos planos del dominio: es lo que el repositorio entrega al resto del módulo.
// No extienden Document, así el servicio no depende de Mongoose.

export interface ICashShift {
    _id: Types.ObjectId;
    openedBy: Types.ObjectId;
    closedBy?: Types.ObjectId;
    status: CashShiftStatus;
    openingDate: Date;
    closingDate?: Date;
    initialBalance: number;
    totalSalesCash: number;
    totalIncomes: number;
    totalExpenses: number;
    expectedBalance: number;
    realBalance?: number;
    difference?: number;
    notes?: string;
}

export interface CashOperator {
    _id: Types.ObjectId;
    nombre: string;
}

/** Turno con el usuario que lo abrió ya resuelto (null si ese usuario fue eliminado). */
export type CashShiftWithOperator = Omit<ICashShift, 'openedBy'> & {
    openedBy: CashOperator | null;
};

export interface ICashMovement {
    _id: Types.ObjectId;
    shiftId: Types.ObjectId;
    type: CashMovementType;
    amount: number;
    reason: string;
    createdAt: Date;
}

const CashShiftSchema = new Schema<ICashShift>({
    openedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    closedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['OPEN', 'CLOSED'], default: 'OPEN' },
    openingDate: { type: Date, default: Date.now },
    closingDate: { type: Date },
    initialBalance: { type: Number, required: true, default: 0 },
    totalSalesCash: { type: Number, default: 0 },
    totalIncomes: { type: Number, default: 0 },
    totalExpenses: { type: Number, default: 0 },
    expectedBalance: { type: Number, default: 0 },
    realBalance: { type: Number },
    difference: { type: Number },
    notes: { type: String }
});

const CashMovementSchema = new Schema<ICashMovement>({
    shiftId: { type: Schema.Types.ObjectId, ref: 'CashShift', required: true },
    type: { type: String, enum: ['INCOME', 'EXPENSE'], required: true },
    amount: { type: Number, required: true },
    reason: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

export const CashMovement = mongoose.model<ICashMovement>('CashMovement', CashMovementSchema);
export const CashShift = mongoose.model<ICashShift>('CashShift', CashShiftSchema);
