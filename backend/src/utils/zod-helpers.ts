// File: backend/src/utils/zod.helpers.ts
// Piezas de schema reutilizables entre módulos.

import { z } from 'zod';

/** ObjectId de MongoDB como string. */
export const objectId = (message = 'ID inválido') =>
    z.string().regex(/^[0-9a-fA-F]{24}$/, message);

/** Schema para rutas cuyo único parámetro es un ObjectId, p. ej. idParam('shiftId'). */
export const idParam = <K extends string>(name: K, message = 'ID inválido') =>
    z.object({
        params: z.object({ [name]: objectId(message) } as Record<K, ReturnType<typeof objectId>>),
    });
