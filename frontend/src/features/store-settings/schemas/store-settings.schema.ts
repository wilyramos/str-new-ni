// File: frontend/src/features/store-settings/schemas/store-settings.schema.ts
// Contrato de GET/PUT /settings/v3 (backend/src/modules/store-settings).

import { z } from "zod";

const str = z.string().catch("");

/** Iconos de los bloques de contenido (mismo listado que CONTENT_ICONS del backend). */
export const CONTENT_ICONS = [
    "badge-check", "truck", "map-pin", "credit-card", "shield-check", "zap",
    "refresh-ccw", "gift", "headphones", "star", "package", "clock",
    "help-circle", "file-text", "message-circle", "book-open", "shopping-bag", "mail",
] as const;
export type ContentIcon = (typeof CONTENT_ICONS)[number];

const HomeFeatureSchema = z.object({
    title: z.string(),
    subtitle: str,
    icon: z.enum(CONTENT_ICONS).catch("badge-check"),
});

const FaqSchema = z.object({ question: z.string(), answer: z.string() });

const HelpTopicSchema = z.object({
    title: z.string(),
    description: str,
    href: z.string(),
    icon: z.enum(CONTENT_ICONS).catch("help-circle"),
});

export const StoreSettingsSchema = z.object({
    identity: z.object({
        storeName: z.string().catch("Ereni"),
        legalName: str,
        taxId: str,
        slogan: str,
        description: str,
        logoUrl: str,
        logoDarkUrl: str,
        faviconUrl: str,
        siteUrl: str,
    }),
    contact: z.object({
        email: str,
        supportEmail: str,
        phone: str,
        whatsappNumber: str,
        whatsappMessage: str,
        businessHours: str,
        address: z.object({
            street: str,
            city: str,
            region: str,
            country: str,
            mapsUrl: str,
        }),
    }),
    social: z.object({
        facebook: str,
        instagram: str,
        tiktok: str,
        youtube: str,
        x: str,
    }),
    theme: z.object({
        brandPrimary: str,
        brandSecondary: str,
        brandAccent: str,
        buttonPrimaryBg: str,
        buttonPrimaryText: str,
        buttonPrimaryHover: str,
        surfacePrimary: str,
        surfaceSecondary: str,
        textPrimary: str,
        textSecondary: str,
        textTertiary: str,
        borderPrimary: str,
        buttonSecondaryBg: str,
        buttonSecondaryText: str,
        buttonSecondaryHover: str,
        salePrice: str,
        topBarBg: str,
        topBarText: str,
    }),
    seo: z.object({
        metaTitle: str,
        metaDescription: str,
        keywords: z.array(z.string()).catch([]),
        ogImageUrl: str,
    }),
    features: z.object({
        showHomeFeatures: z.boolean().catch(true),
        showWhatsappButton: z.boolean().catch(true),
        showSocialLinks: z.boolean().catch(true),
        showPaymentMethods: z.boolean().catch(true),
    }),
    content: z.object({
        homeFeatures: z.array(HomeFeatureSchema).catch([]),
        faqs: z.array(FaqSchema).catch([]),
        product: z.object({ warrantyText: str, warrantyLink: str }),
        helpCenter: z.object({ title: str, subtitle: str, topics: z.array(HelpTopicSchema).catch([]) }),
        comingSoon: z.object({ title: str, message: str }),
    }),
    updatedAt: z.string().nullable().optional(),
});

export type StoreSettings = z.infer<typeof StoreSettingsSchema>;
export type StoreTheme = StoreSettings["theme"];
export type StoreContent = StoreSettings["content"];
export type HomeFeature = StoreContent["homeFeatures"][number];
export type Faq = StoreContent["faqs"][number];
export type HelpTopic = StoreContent["helpCenter"]["topics"][number];

/** Lo que se envía al guardar: cualquier sección, parcial. */
export type UpdateStoreSettingsDTO = {
    [K in Exclude<keyof StoreSettings, "updatedAt">]?: Partial<StoreSettings[K]>;
};

/** Etiquetas de los iconos para el selector del panel. */
export const CONTENT_ICON_LABELS: Record<ContentIcon, string> = {
    "badge-check": "Original / verificado",
    truck: "Envío",
    "map-pin": "Ubicación",
    "credit-card": "Pago",
    "shield-check": "Garantía / seguridad",
    zap: "Rapidez",
    "refresh-ccw": "Cambios y devoluciones",
    gift: "Regalo / promoción",
    headphones: "Atención al cliente",
    star: "Calidad",
    package: "Paquete",
    clock: "Horario / tiempo",
    "help-circle": "Ayuda / preguntas",
    "file-text": "Documento",
    "message-circle": "Mensaje / chat",
    "book-open": "Libro / guía",
    "shopping-bag": "Compra / pedido",
    mail: "Correo",
};

export const StoreSettingsApiResponseSchema = z.object({
    success: z.boolean(),
    message: z.string().optional(),
    data: StoreSettingsSchema,
});

/**
 * Respaldo si la API no responde (mismos valores que STORE_SETTINGS_DEFAULTS del backend).
 * Así la tienda nunca se queda sin nombre ni colores.
 */
export const STORE_SETTINGS_FALLBACK: StoreSettings = {
    identity: {
        storeName: "Ereni",
        legalName: "",
        taxId: "",
        slogan: "Calidad a tu alcance",
        description: "Descubre la selección más curada de moda y accesorios. Envíos a todo el Perú.",
        logoUrl: "",
        logoDarkUrl: "",
        faviconUrl: "",
        siteUrl: "",
    },
    contact: {
        email: "",
        supportEmail: "",
        phone: "",
        whatsappNumber: "",
        whatsappMessage: "Hola, tengo una consulta sobre la tienda.",
        businessHours: "Lunes a sábado de 9:00 a. m. a 8:00 p. m.",
        address: { street: "", city: "", region: "", country: "Perú", mapsUrl: "" },
    },
    social: { facebook: "", instagram: "", tiktok: "", youtube: "", x: "" },
    theme: {
        brandPrimary: "#8b1538",
        brandSecondary: "#f5f5f7",
        brandAccent: "#8b1538",
        buttonPrimaryBg: "#8b1538",
        buttonPrimaryText: "#ffffff",
        buttonPrimaryHover: "#5a0d24",
        surfacePrimary: "#ffffff",
        surfaceSecondary: "#f5f5f7",
        textPrimary: "#1d1d1f",
        textSecondary: "#515154",
        textTertiary: "#86868b",
        borderPrimary: "#e5e5ea",
        buttonSecondaryBg: "#f5f5f7",
        buttonSecondaryText: "#1d1d1f",
        buttonSecondaryHover: "#e5e5ea",
        salePrice: "#d0021b",
        topBarBg: "#8b1538",
        topBarText: "#ffffff",
    },
    seo: { metaTitle: "", metaDescription: "", keywords: [], ogImageUrl: "" },
    features: { showHomeFeatures: true, showWhatsappButton: true, showSocialLinks: true, showPaymentMethods: true },
    content: {
        homeFeatures: [
            { title: "100% originales", subtitle: "", icon: "badge-check" },
            { title: "Envío gratis*", subtitle: "En compras seleccionadas", icon: "truck" },
            { title: "Todo el Perú", subtitle: "Envíos asegurados", icon: "map-pin" },
            { title: "Pagos seguros", subtitle: "Yape, Plin y tarjetas", icon: "credit-card" },
            { title: "Garantía oficial", subtitle: "", icon: "shield-check" },
            { title: "Entrega inmediata", subtitle: "En tu ciudad", icon: "zap" },
        ],
        faqs: [],
        product: { warrantyText: "12 meses oficial", warrantyLink: "/politicas-de-cambios-y-devoluciones" },
        helpCenter: {
            title: "Centro de ayuda",
            subtitle: "Estamos aquí para ayudarte con tus compras.",
            topics: [
                { title: "Contacto y soporte", description: "Habla con nuestro equipo por WhatsApp o correo.", href: "/hc/contacto-y-soporte", icon: "headphones" },
                { title: "Proceso de compra", description: "Pedidos, pagos y envíos paso a paso.", href: "/hc/proceso-de-compra", icon: "shopping-bag" },
                { title: "Garantías y devoluciones", description: "Cambios, devoluciones y reembolsos.", href: "/hc/garantias-y-devoluciones", icon: "refresh-ccw" },
                { title: "Preguntas frecuentes", description: "Respuestas rápidas a las dudas más comunes.", href: "/hc/preguntas-frecuentes", icon: "help-circle" },
                { title: "Política de privacidad", description: "Cómo cuidamos y usamos tus datos.", href: "/hc/politicas-de-privacidad", icon: "shield-check" },
                { title: "Libro de reclamaciones", description: "Registra una queja o un reclamo.", href: "/libro-de-reclamaciones", icon: "book-open" },
            ],
        },
        comingSoon: {
            title: "Muy pronto.",
            message: "Estamos rediseñando nuestra plataforma para ofrecerte un catálogo superior. Síguenos en nuestras redes para estar al tanto de los lanzamientos.",
        },
    },
    updatedAt: null,
};

/** Etiqueta y variable CSS (globals.css) de cada color configurable. */
export const THEME_GROUPS = ["Marca", "Botones", "Fondos y textos", "Precios y avisos"] as const;

export const THEME_FIELDS: { key: keyof StoreTheme; label: string; cssVar: string; description: string; group: (typeof THEME_GROUPS)[number] }[] = [
    { key: "brandPrimary", label: "Color principal", cssVar: "--brand-primary", description: "Identidad: encabezados, logotipo por defecto y bloques destacados.", group: "Marca" },
    { key: "brandSecondary", label: "Color secundario", cssVar: "--brand-secondary", description: "Fondos de bandas y contenedores suaves.", group: "Marca" },
    { key: "brandAccent", label: "Color de acento", cssVar: "--brand-accent", description: "Enlaces, foco, iconos de beneficios y acciones secundarias.", group: "Marca" },
    { key: "buttonPrimaryBg", label: "Botón principal: fondo", cssVar: "--button-primary-bg", description: "\"Comprar ahora\", \"Iniciar sesión\", \"Guardar\".", group: "Botones" },
    { key: "buttonPrimaryText", label: "Botón principal: texto", cssVar: "--button-primary-text", description: "Debe contrastar con el fondo del botón.", group: "Botones" },
    { key: "buttonPrimaryHover", label: "Botón principal: hover", cssVar: "--button-primary-hover", description: "Fondo al pasar el cursor.", group: "Botones" },
    { key: "surfacePrimary", label: "Fondo principal", cssVar: "--surface-primary", description: "Fondo de páginas, tarjetas y menús.", group: "Fondos y textos" },
    { key: "surfaceSecondary", label: "Fondo secundario", cssVar: "--surface-secondary", description: "Bandas, campos y fondo de las fotos de producto.", group: "Fondos y textos" },
    { key: "textPrimary", label: "Texto principal", cssVar: "--text-primary", description: "Títulos, marcas y precios.", group: "Fondos y textos" },
    { key: "textSecondary", label: "Texto secundario", cssVar: "--text-secondary", description: "Nombres de producto y párrafos.", group: "Fondos y textos" },
    { key: "textTertiary", label: "Texto terciario", cssVar: "--text-tertiary", description: "Ayudas, fechas y textos discretos.", group: "Fondos y textos" },
    { key: "borderPrimary", label: "Bordes", cssVar: "--border-primary", description: "Líneas divisorias y bordes de campos.", group: "Fondos y textos" },
    { key: "buttonSecondaryBg", label: "Botón secundario: fondo", cssVar: "--button-secondary-bg", description: "\"Añadir al carrito\" y acciones secundarias.", group: "Botones" },
    { key: "buttonSecondaryText", label: "Botón secundario: texto", cssVar: "--button-secondary-text", description: "Debe contrastar con su fondo.", group: "Botones" },
    { key: "buttonSecondaryHover", label: "Botón secundario: hover", cssVar: "--button-secondary-hover", description: "Fondo al pasar el cursor.", group: "Botones" },
    { key: "salePrice", label: "Precio de oferta", cssVar: "--price-sale", description: "Precio rebajado, % de descuento y enlace \"Ofertas\".", group: "Precios y avisos" },
    { key: "topBarBg", label: "Barra de avisos: fondo", cssVar: "--topbar-bg", description: "Franja superior con promociones.", group: "Precios y avisos" },
    { key: "topBarText", label: "Barra de avisos: texto", cssVar: "--topbar-text", description: "Debe contrastar con su fondo.", group: "Precios y avisos" },
];
