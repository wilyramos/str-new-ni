// File: backend/src/modules/media/media.schema.ts
import { z } from 'zod';
import { idParam } from '../../utils/zod-helpers';
import { MEDIA_FOLDERS, RESOURCE_TYPES } from '../../models/media.model';

const folder = z.enum(MEDIA_FOLDERS, { error: `Carpeta inválida. Valores permitidos: ${MEDIA_FOLDERS.join(', ')}` });

export const ListMediaSchema = z.object({
    query: z.object({
        folder,
        page: z.coerce.number().int().min(1).catch(1),
        limit: z.coerce.number().int().min(1).max(50).catch(20),
    }),
});

export const SignUploadSchema = z.object({
    body: z.object({ folder }),
});

/** Registro de un archivo que el navegador subió directo a Cloudinary con una firma nuestra. */
export const RegisterMediaSchema = z.object({
    body: z
        .object({
            folder,
            secureUrl: z.url({ protocol: /^https$/, error: 'La URL debe ser HTTPS' }),
            publicId: z.string().trim().min(1, 'publicId es requerido').max(300),
            format: z.string().trim().min(1, 'format es requerido').max(20),
            bytes: z.number().int().min(0),
            width: z.number().int().min(0).optional(),
            height: z.number().int().min(0).optional(),
            duration: z.number().min(0).optional(),
            resourceType: z.enum(RESOURCE_TYPES).default('video'),
        })
        .refine((data) => data.publicId.startsWith(`${data.folder}/`), {
            message: 'El publicId no corresponde a la carpeta indicada',
            path: ['publicId'],
        }),
});

export const MediaIdParamSchema = idParam('id', 'ID inválido');

export type ListMediaQuery = z.infer<typeof ListMediaSchema>['query'];
export type RegisterMediaDto = z.infer<typeof RegisterMediaSchema>['body'];
