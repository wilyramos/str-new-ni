// File: backend/src/modules/claim/claim.schema.ts
// Mismas reglas que el formulario público (frontend/src/schemas/claim.schema.ts).
import { z } from 'zod';
import { idParam } from '../../utils/zod-helpers';
import { CLAIM_DOCUMENT_TYPES, CLAIM_STATUSES, CLAIM_TYPES } from '../../models/claim.model';

const DOCUMENT_RULES: Record<(typeof CLAIM_DOCUMENT_TYPES)[number], { regex: RegExp; message: string }> = {
    DNI: { regex: /^\d{8}$/, message: 'El DNI debe constar exactamente de 8 dígitos numéricos' },
    RUC: {
        regex: /^(10|15|17|20)\d{9}$/,
        message: 'El RUC ingresado no es válido (Debe tener 11 dígitos y comenzar con 10, 15, 17 o 20)',
    },
    CE: { regex: /^[a-zA-Z0-9]{9,12}$/, message: 'El Carné de Extranjería debe tener entre 9 y 12 caracteres alfanuméricos' },
};

const consumer = z.object({
    nombres: z.string().trim().min(3, 'El nombre completo o razón social debe tener al menos 3 caracteres').max(150),
    tipoDocumento: z.enum(CLAIM_DOCUMENT_TYPES, { error: 'Seleccione un tipo de documento válido (DNI, CE o RUC)' }),
    numeroDocumento: z.string().trim().min(1, 'El número de documento es requerido'),
    celular: z
        .string()
        .trim()
        .regex(/^9\d{8}$/, 'El número de celular debe ser un formato peruano válido (9 dígitos y empezar con 9)'),
    email: z.string().trim().toLowerCase().email('Ingrese un formato de correo electrónico válido'),
    direccion: z.string().trim().min(5, 'La dirección debe ser detallada y clara').max(300),
    ciudad: z.string().trim().min(2, 'La provincia o ciudad es requerida').max(100),
    region: z.string().trim().min(2, 'El departamento o región es requerido').max(100),
});

const detail = z.object({
    tipoReclamo: z.enum(CLAIM_TYPES, { error: 'Debe especificar si corresponde a una Queja o un Reclamo' }),
    fechaIncidencia: z.coerce.date({ error: 'La fecha del suceso es requerida' }),
    detalle: z.string().trim().min(20, 'El detalle del suceso debe tener al menos 20 caracteres').max(2000),
    pedido: z.string().trim().min(10, 'Debe especificar concretamente cuál es su solicitud').max(1000),
});

export const CreateClaimSchema = z.object({
    body: z
        .object({ consumer, detail })
        .superRefine((data, ctx) => {
            const rule = DOCUMENT_RULES[data.consumer.tipoDocumento];
            if (!rule.regex.test(data.consumer.numeroDocumento)) {
                ctx.addIssue({ code: 'custom', message: rule.message, path: ['consumer', 'numeroDocumento'] });
            }
            if (data.detail.fechaIncidencia > new Date()) {
                ctx.addIssue({
                    code: 'custom',
                    message: 'La fecha del suceso no puede ser posterior a la fecha actual',
                    path: ['detail', 'fechaIncidencia'],
                });
            }
        }),
});

export const TrackClaimSchema = z.object({
    query: z.object({
        correlativo: z.string({ error: 'El correlativo es requerido' }).trim().min(1, 'El correlativo es requerido').max(30),
        numeroDocumento: z
            .string({ error: 'El número de documento es requerido' })
            .trim()
            .min(1, 'El número de documento es requerido')
            .max(20),
    }),
});

export const GetClaimsSchema = z.object({
    query: z.object({
        estado: z.enum(CLAIM_STATUSES, { error: 'Estado inválido' }).optional(),
        search: z.string().trim().max(100).optional(),
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),
    }),
});

export const ResolveClaimSchema = z.object({
    params: idParam('id', 'ID de reclamo inválido').shape.params,
    body: z.object({
        estado: z.enum(['En Proceso', 'Resuelto'], { error: 'El estado debe ser "En Proceso" o "Resuelto"' }),
        respuestaProveedor: z
            .string({ error: 'La respuesta es requerida' })
            .trim()
            .min(20, 'La respuesta institucional debe contener una explicación clara de al menos 20 caracteres.')
            .max(3000),
    }),
});

export const ClaimIdParamSchema = idParam('id', 'ID de reclamo inválido');

export type CreateClaimDto = z.infer<typeof CreateClaimSchema>['body'];
export type GetClaimsQuery = z.infer<typeof GetClaimsSchema>['query'];
export type ResolveClaimDto = z.infer<typeof ResolveClaimSchema>['body'];
