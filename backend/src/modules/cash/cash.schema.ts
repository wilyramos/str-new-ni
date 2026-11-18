// File: backend/src/modules/cash/cash.schema.ts
import { z } from 'zod';
import { idParam, objectId } from '../../utils/zod-helpers';

export const OpenShiftSchema = z.object({
    body: z.object({
        initialBalance: z
            .number({ error: 'El saldo inicial debe ser un número' })
            .min(0, 'El saldo inicial no puede ser negativo'),
    }),
});

export const AddMovementSchema = z.object({
    body: z.object({
        shiftId: objectId('ID de turno inválido'),
        type: z.enum(['INCOME', 'EXPENSE'], { error: 'El tipo debe ser INCOME o EXPENSE' }),
        amount: z
            .number({ error: 'El monto debe ser un número' })
            .positive('El monto debe ser mayor a cero'),
        reason: z.string().trim().min(1, 'El motivo es requerido').max(200),
    }),
});

export const CloseShiftSchema = z.object({
    body: z.object({
        shiftId: objectId('ID de turno inválido'),
        realBalance: z
            .number({ error: 'El saldo real debe ser un número' })
            .min(0, 'El saldo real no puede ser negativo'),
        notes: z.string().trim().max(500).optional(),
    }),
});

export const ShiftIdParamSchema = idParam('shiftId', 'ID de turno inválido');

export type OpenShiftDto = z.infer<typeof OpenShiftSchema>['body'];
export type AddMovementDto = z.infer<typeof AddMovementSchema>['body'];
export type CloseShiftDto = z.infer<typeof CloseShiftSchema>['body'];
