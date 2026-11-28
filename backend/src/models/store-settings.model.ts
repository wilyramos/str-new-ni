// File: backend/src/models/store-settings.model.ts
// Configuración global de la tienda (documento único): identidad, contacto, redes,
// apariencia, SEO y funciones visibles. La tienda la lee para pintarse.

import { Schema, Types, model } from 'mongoose';

export const STORE_SETTINGS_KEY = 'main';

export interface IStoreIdentity {
    storeName: string;       // Nombre comercial visible ("Ereni")
    legalName: string;       // Razón social (documentos legales)
    taxId: string;           // RUC / identificador fiscal
    slogan: string;
    description: string;     // Texto corto del footer / "sobre nosotros"
    logoUrl: string;         // Logo sobre fondo claro
    logoDarkUrl: string;     // Logo sobre fondo oscuro
    faviconUrl: string;
    siteUrl: string;         // URL pública canónica (https://...)
}

export interface IStoreAddress {
    street: string;
    city: string;
    region: string;
    country: string;
    mapsUrl: string;
}

export interface IStoreContact {
    email: string;           // Correo general
    supportEmail: string;    // Correo de soporte / posventa
    phone: string;           // Teléfono visible
    whatsappNumber: string;  // Solo dígitos con código de país (51987654321)
    whatsappMessage: string; // Mensaje inicial por defecto
    businessHours: string;
    address: IStoreAddress;
}

export interface IStoreSocial {
    facebook: string;
    instagram: string;
    tiktok: string;
    youtube: string;
    x: string;
}

export interface IStoreTheme {
    brandPrimary: string;
    brandSecondary: string;
    brandAccent: string;
    buttonPrimaryBg: string;
    buttonPrimaryText: string;
    buttonPrimaryHover: string;
    surfacePrimary: string;
    surfaceSecondary: string;
    textPrimary: string;
    textSecondary: string;
    textTertiary: string;
    borderPrimary: string;
    buttonSecondaryBg: string;
    buttonSecondaryText: string;
    buttonSecondaryHover: string;
    salePrice: string;
    topBarBg: string;
    topBarText: string;
}

export interface IStoreSeo {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
    ogImageUrl: string;
}

/** Iconos disponibles para los bloques de contenido (el frontend los traduce a su librería). */
export const CONTENT_ICONS = [
    'badge-check', 'truck', 'map-pin', 'credit-card', 'shield-check', 'zap',
    'refresh-ccw', 'gift', 'headphones', 'star', 'package', 'clock',
    'help-circle', 'file-text', 'message-circle', 'book-open', 'shopping-bag', 'mail',
] as const;
export type ContentIcon = (typeof CONTENT_ICONS)[number];

export interface IHomeFeature {
    title: string;
    subtitle: string;
    icon: ContentIcon;
}

export interface IHelpTopic {
    title: string;
    description: string;
    href: string;
    icon: ContentIcon;
}

export interface IFaq {
    question: string;
    answer: string;
}

/** Textos y bloques editables que se muestran en la tienda. */
export interface IStoreContent {
    homeFeatures: IHomeFeature[];
    faqs: IFaq[];
    product: {
        warrantyText: string; // "12 meses oficial"
        warrantyLink: string; // página de garantías
    };
    helpCenter: {
        title: string;
        subtitle: string;
        /** Temas del centro de ayuda: tarjetas del índice /hc y menú lateral. */
        topics: IHelpTopic[];
    };
    comingSoon: {
        title: string;
        message: string;
    };
}

export interface IStoreFeatures {
    showHomeFeatures: boolean;
    showWhatsappButton: boolean;
    showSocialLinks: boolean;
    showPaymentMethods: boolean;
}

export interface IStoreSettingsData {
    identity: IStoreIdentity;
    contact: IStoreContact;
    social: IStoreSocial;
    theme: IStoreTheme;
    seo: IStoreSeo;
    features: IStoreFeatures;
    content: IStoreContent;
}

export interface IStoreSettings extends IStoreSettingsData {
    _id: Types.ObjectId;
    key: string;
    createdAt: Date;
    updatedAt: Date;
}

// Sin default: un campo ausente toma el valor de STORE_SETTINGS_DEFAULTS; '' significa "vacío a propósito".
const str = { type: String, trim: true };

const StoreSettingsSchema = new Schema<IStoreSettings>(
    {
        key: { type: String, required: true, unique: true, default: STORE_SETTINGS_KEY },
        identity: {
            storeName: str, legalName: str, taxId: str, slogan: str, description: str,
            logoUrl: str, logoDarkUrl: str, faviconUrl: str, siteUrl: str,
        },
        contact: {
            email: str, supportEmail: str, phone: str, whatsappNumber: str,
            whatsappMessage: str, businessHours: str,
            address: { street: str, city: str, region: str, country: str, mapsUrl: str },
        },
        social: { facebook: str, instagram: str, tiktok: str, youtube: str, x: str },
        theme: {
            brandPrimary: str, brandSecondary: str, brandAccent: str,
            buttonPrimaryBg: str, buttonPrimaryText: str, buttonPrimaryHover: str,
            surfacePrimary: str, surfaceSecondary: str, textPrimary: str, textSecondary: str, textTertiary: str, borderPrimary: str, buttonSecondaryBg: str, buttonSecondaryText: str, buttonSecondaryHover: str, salePrice: str, topBarBg: str, topBarText: str,
        },
        seo: {
            metaTitle: str, metaDescription: str,
            keywords: { type: [String], default: undefined },
            ogImageUrl: str,
        },
        features: {
            showHomeFeatures: { type: Boolean },
            showWhatsappButton: { type: Boolean },
            showSocialLinks: { type: Boolean },
            showPaymentMethods: { type: Boolean },
        },
        content: {
            // default: undefined → un array nunca guardado toma el valor por defecto (no []).
            homeFeatures: {
                type: [{ _id: false, title: str, subtitle: str, icon: { type: String, enum: CONTENT_ICONS } }],
                default: undefined,
            },
            faqs: { type: [{ _id: false, question: str, answer: str }], default: undefined },
            product: { warrantyText: str, warrantyLink: str },
            helpCenter: {
                title: str,
                subtitle: str,
                topics: {
                    type: [{ _id: false, title: str, description: str, href: str, icon: { type: String, enum: CONTENT_ICONS } }],
                    default: undefined,
                },
            },
            comingSoon: { title: str, message: str },
        },
    },
    { timestamps: true, minimize: false }
);

export const StoreSettings = model<IStoreSettings>('StoreSettings', StoreSettingsSchema);
