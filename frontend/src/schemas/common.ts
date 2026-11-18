// src/schemas/common.ts
// Respuestas genéricas compartidas por todos los módulos.
import { z } from 'zod';

// ---------- Respuestas de error ----------
export const ErrorResponseSchema = z.object({
    message: z.string(),
});

export const ErrorResponse = z.object({
    message: z.string(),
});

export const SuccessResponse = z.object({
    message: z.string(),
});

// Envoltorio de respuesta del backend v3 (ApiResponse.success / ApiResponse.paginated)
export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    statusCode: z.number(),
    message: z.string(),
    data: dataSchema,
    meta: z.object({ total: z.number(), page: z.number(), pages: z.number(), limit: z.number().optional() }).optional(),
    timestamp: z.string().optional(),
  });
