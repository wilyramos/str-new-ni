// File: backend/src/modules/store-settings/store-settings.schema.ts
import { z } from 'zod';
import { CONTENT_ICONS } from '../../models/store-settings.model';

// Cadena vacía = "sin valor". Todos los campos son opcionales: la actualización es parcial por sección.
const text = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`);

const url = z
    .string()
    .trim()
    .max(1000)
    .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v) || v.startsWith('/'), 'Debe ser una URL (https://...) o una ruta (/...)');

const email = z
    .string()
    .trim()
    .max(150)
    .refine((v) => v === '' || z.email().safeParse(v).success, 'Correo electrónico inválido');

const hexColor = z
    .string()
    .trim()
    .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Color inválido (usa formato #RRGGBB)');

const identity = z.object({
    storeName: text(80).min(1, 'El nombre de la tienda es obligatorio'),
    legalName: text(150),
    taxId: text(20),
    slogan: text(150),
    description: text(500),
    logoUrl: url,
    logoDarkUrl: url,
    faviconUrl: url,
    siteUrl: url,
}).partial();

const address = z.object({
    street: text(200),
    city: text(100),
    region: text(100),
    country: text(100),
    mapsUrl: url,
}).partial();

const contact = z.object({
    email,
    supportEmail: email,
    phone: text(30),
    whatsappNumber: z
        .string()
        .trim()
        .transform((v) => v.replace(/[\s+()-]/g, ''))
        .refine((v) => v === '' || /^\d{8,15}$/.test(v), 'Número de WhatsApp inválido: solo dígitos con código de país (ej. 51987654321)'),
    whatsappMessage: text(300),
    businessHours: text(200),
    address,
}).partial();

const social = z.object({
    facebook: url,
    instagram: url,
    tiktok: url,
    youtube: url,
    x: url,
}).partial();

const theme = z.object({
    brandPrimary: hexColor,
    brandSecondary: hexColor,
    brandAccent: hexColor,
    buttonPrimaryBg: hexColor,
    buttonPrimaryText: hexColor,
    buttonPrimaryHover: hexColor,
    surfacePrimary: hexColor,
    surfaceSecondary: hexColor,
    textPrimary: hexColor,
    textSecondary: hexColor,
    textTertiary: hexColor,
    borderPrimary: hexColor,
    buttonSecondaryBg: hexColor,
    buttonSecondaryText: hexColor,
    buttonSecondaryHover: hexColor,
    salePrice: hexColor,
    topBarBg: hexColor,
    topBarText: hexColor,
}).partial();

const seo = z.object({
    metaTitle: text(70),
    metaDescription: text(200),
    keywords: z.array(text(50)).max(30, 'Máximo 30 palabras clave'),
    ogImageUrl: url,
}).partial();

const features = z.object({
    showHomeFeatures: z.boolean(),
    showWhatsappButton: z.boolean(),
    showSocialLinks: z.boolean(),
    showPaymentMethods: z.boolean(),
}).partial();

const content = z.object({
    homeFeatures: z
        .array(z.object({
            title: text(60).min(1, 'Cada beneficio necesita un título'),
            subtitle: text(80).default(''),
            icon: z.enum(CONTENT_ICONS, { error: 'Icono no válido' }),
        }))
        .max(8, 'Máximo 8 beneficios'),
    faqs: z
        .array(z.object({
            question: text(200).min(1, 'La pregunta no puede estar vacía'),
            answer: text(2000).min(1, 'La respuesta no puede estar vacía'),
        }))
        .max(50, 'Máximo 50 preguntas'),
    product: z.object({ warrantyText: text(80), warrantyLink: url }).partial(),
    helpCenter: z.object({
        title: text(80),
        subtitle: text(200),
        topics: z
            .array(z.object({
                title: text(60).min(1, 'Cada tema necesita un título'),
                description: text(140).default(''),
                href: url.refine((v) => v !== '', 'Cada tema necesita un enlace'),
                icon: z.enum(CONTENT_ICONS, { error: 'Icono no válido' }),
            }))
            .max(12, 'Máximo 12 temas'),
    }).partial(),
    comingSoon: z.object({ title: text(80), message: text(500) }).partial(),
}).partial();

export const UpdateStoreSettingsSchema = z.object({
    body: z.object({ identity, contact, social, theme, seo, features, content }).partial().strict(),
});

export type UpdateStoreSettingsDto = z.infer<typeof UpdateStoreSettingsSchema>['body'];
