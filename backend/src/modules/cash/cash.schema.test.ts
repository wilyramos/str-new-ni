// File: backend/src/modules/cash/cash.schema.test.ts
import { describe, expect, it } from 'vitest';
import { AddMovementSchema, CloseShiftSchema, OpenShiftSchema, ShiftIdParamSchema } from './cash.schema';

const shiftId = '64b000000000000000000001';

describe('schemas de caja', () => {
    describe('OpenShiftSchema', () => {
        it('acepta un saldo inicial de cero o mayor', () => {
            expect(OpenShiftSchema.safeParse({ body: { initialBalance: 0 } }).success).toBe(true);
            expect(OpenShiftSchema.safeParse({ body: { initialBalance: 150.5 } }).success).toBe(true);
        });

        it('rechaza saldo negativo, texto o ausente', () => {
            expect(OpenShiftSchema.safeParse({ body: { initialBalance: -1 } }).success).toBe(false);
            expect(OpenShiftSchema.safeParse({ body: { initialBalance: '100' } }).success).toBe(false);
            expect(OpenShiftSchema.safeParse({ body: {} }).success).toBe(false);
        });

        it('descarta campos no declarados, como userId', () => {
            const result = OpenShiftSchema.parse({ body: { initialBalance: 10, userId: 'otro' } });
            expect(result.body).toEqual({ initialBalance: 10 });
        });
    });

    describe('AddMovementSchema', () => {
        const valid = { shiftId, type: 'INCOME', amount: 10, reason: 'Sencillo' };

        it('acepta un movimiento válido y recorta el motivo', () => {
            const result = AddMovementSchema.parse({ body: { ...valid, reason: '  Sencillo  ' } });
            expect(result.body.reason).toBe('Sencillo');
        });

        it.each([
            ['monto cero', { amount: 0 }],
            ['monto negativo', { amount: -5 }],
            ['tipo desconocido', { type: 'OTRO' }],
            ['motivo vacío', { reason: '   ' }],
            ['id de turno inválido', { shiftId: 'abc' }],
        ])('rechaza %s', (_name, override) => {
            expect(AddMovementSchema.safeParse({ body: { ...valid, ...override } }).success).toBe(false);
        });
    });

    describe('CloseShiftSchema', () => {
        it('acepta el cierre con o sin notas', () => {
            expect(CloseShiftSchema.safeParse({ body: { shiftId, realBalance: 0 } }).success).toBe(true);
            expect(CloseShiftSchema.safeParse({ body: { shiftId, realBalance: 50, notes: 'ok' } }).success).toBe(true);
        });

        it('rechaza saldo real negativo', () => {
            expect(CloseShiftSchema.safeParse({ body: { shiftId, realBalance: -1 } }).success).toBe(false);
        });
    });

    describe('ShiftIdParamSchema', () => {
        it('exige un ObjectId válido', () => {
            expect(ShiftIdParamSchema.safeParse({ params: { shiftId } }).success).toBe(true);
            expect(ShiftIdParamSchema.safeParse({ params: { shiftId: 'abc' } }).success).toBe(false);
        });
    });
});
