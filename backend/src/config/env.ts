// File: backend/src/config/env.ts
// Única fuente de configuración: carga .env una sola vez, valida y exporta `env`.
// El resto del código no debe leer process.env directamente.

import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

// Una variable definida pero vacía (FOO=) cuenta como no definida.
const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);
const optionalString = z.preprocess(emptyToUndefined, z.string().optional());
const requiredString = (name: string) =>
    z.preprocess(emptyToUndefined, z.string({ error: `${name} es obligatoria` }));

const envSchema = z.object({
    // ── Servidor ──
    NODE_ENV: optionalString,
    PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().default(4000)),
    // Nº de proxies de confianza delante del API (Render, Railway, Nginx...). Sin definir = ninguno.
    TRUST_PROXY: z.preprocess(emptyToUndefined, z.coerce.number().int().nonnegative().optional()),
    API_URL: optionalString,
    FRONTEND_URL: z.preprocess(emptyToUndefined, z.string().default('http://localhost:3000')),

    // ── Obligatorias ──
    DATABASE_URL: requiredString('DATABASE_URL'),
    JWT_SECRET: requiredString('JWT_SECRET'),
    RESEND_API_KEY: requiredString('RESEND_API_KEY'),

    // ── Integraciones (opcionales: solo fallan las funciones que las usan) ──
    CLOUDINARY_CLOUD_NAME: optionalString,
    CLOUDINARY_API_KEY: optionalString,
    CLOUDINARY_API_SECRET: optionalString,
    GOOGLE_CLIENT_ID: optionalString,
    CULQI_API_KEY: optionalString,
    CULQI_SECRET_KEY: optionalString,
    MERCADOPAGO_ACCESS_TOKEN: optionalString,
    NUBEFACT_RUTA: optionalString,
    NUBEFACT_TOKEN: optionalString,
    NUBEFACT_SERIE_BOLETA: optionalString,
    NUBEFACT_SERIE_NC_BOLETA: optionalString,
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error('Configuración de entorno inválida (revisa backend/.env):');
    for (const issue of parsed.error.issues) {
        console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
