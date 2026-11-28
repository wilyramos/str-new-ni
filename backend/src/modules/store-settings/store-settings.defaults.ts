// File: backend/src/modules/store-settings/store-settings.defaults.ts
// Valores con los que arranca la tienda antes de configurarla desde el panel.
// Cualquier campo que no esté guardado en base de datos toma el valor de aquí.

import { IStoreSettingsData } from '../../models/store-settings.model';

export const STORE_SETTINGS_DEFAULTS: IStoreSettingsData = {
    identity: {
        storeName: 'Ereni',
        legalName: '',
        taxId: '',
        slogan: 'Calidad a tu alcance',
        description: 'Descubre la selección más curada de moda y accesorios. Envíos a todo el Perú.',
        logoUrl: '',
        logoDarkUrl: '',
        faviconUrl: '',
        siteUrl: '',
    },
    contact: {
        email: '',
        supportEmail: '',
        phone: '',
        whatsappNumber: '',
        whatsappMessage: 'Hola, tengo una consulta sobre la tienda.',
        businessHours: 'Lunes a sábado de 9:00 a. m. a 8:00 p. m.',
        address: {
            street: '',
            city: '',
            region: '',
            country: 'Perú',
            mapsUrl: '',
        },
    },
    social: {
        facebook: '',
        instagram: '',
        tiktok: '',
        youtube: '',
        x: '',
    },
    // Coinciden con los valores de :root en frontend/src/app/globals.css.
    theme: {
        brandPrimary: '#8b1538',
        brandSecondary: '#f5f5f7',
        brandAccent: '#8b1538',
        buttonPrimaryBg: '#8b1538',
        buttonPrimaryText: '#ffffff',
        buttonPrimaryHover: '#5a0d24',
        surfacePrimary: '#ffffff',
        surfaceSecondary: '#f5f5f7',
        textPrimary: '#1d1d1f',
        textSecondary: '#515154',
        textTertiary: '#86868b',
        borderPrimary: '#e5e5ea',
        buttonSecondaryBg: '#f5f5f7',
        buttonSecondaryText: '#1d1d1f',
        buttonSecondaryHover: '#e5e5ea',
        salePrice: '#d0021b',
        topBarBg: '#8b1538',
        topBarText: '#ffffff',
    },
    seo: {
        metaTitle: '',
        metaDescription: '',
        keywords: [],
        ogImageUrl: '',
    },
    features: {
        showHomeFeatures: true,
        showWhatsappButton: true,
        showSocialLinks: true,
        showPaymentMethods: true,
    },
    content: {
        homeFeatures: [
            { title: '100% originales', subtitle: '', icon: 'badge-check' },
            { title: 'Envío gratis*', subtitle: 'En compras seleccionadas', icon: 'truck' },
            { title: 'Todo el Perú', subtitle: 'Envíos asegurados', icon: 'map-pin' },
            { title: 'Pagos seguros', subtitle: 'Yape, Plin y tarjetas', icon: 'credit-card' },
            { title: 'Garantía oficial', subtitle: '', icon: 'shield-check' },
            { title: 'Entrega inmediata', subtitle: 'En tu ciudad', icon: 'zap' },
        ],
        faqs: [
            {
                question: '¿Cómo puedo realizar una compra?',
                answer: 'Selecciona tu producto, agrégalo a tu bolsa de compra y finaliza eligiendo tu método de pago preferido. Recibirás una notificación al completar el pedido.',
            },
            {
                question: '¿Hacen envíos a todo el Perú?',
                answer: 'Sí. Realizamos despachos a nivel nacional a través de couriers certificados. Los tiempos de entrega varían según el destino.',
            },
            {
                question: '¿Qué hago si mi producto llega con daños de fábrica?',
                answer: 'Puedes solicitar un cambio o devolución dentro de los primeros días hábiles tras la entrega. Conserva el empaque original, sellos y accesorios.',
            },
            {
                question: '¿Qué métodos de pago aceptan?',
                answer: 'Aceptamos Visa, Mastercard, American Express, Yape y Plin. Todas las transacciones están cifradas para tu seguridad.',
            },
            {
                question: '¿Cuál es el horario de atención?',
                answer: 'Atendemos de lunes a sábado. Fuera de ese horario puedes dejarnos un mensaje por WhatsApp y te contactaremos a primera hora.',
            },
        ],
        product: {
            warrantyText: '12 meses oficial',
            warrantyLink: '/politicas-de-cambios-y-devoluciones',
        },
        helpCenter: {
            title: 'Centro de ayuda',
            subtitle: 'Estamos aquí para ayudarte con tus compras.',
            topics: [
                { title: 'Contacto y soporte', description: 'Habla con nuestro equipo por WhatsApp o correo.', href: '/hc/contacto-y-soporte', icon: 'headphones' },
                { title: 'Proceso de compra', description: 'Pedidos, pagos y envíos paso a paso.', href: '/hc/proceso-de-compra', icon: 'shopping-bag' },
                { title: 'Garantías y devoluciones', description: 'Cambios, devoluciones y reembolsos.', href: '/hc/garantias-y-devoluciones', icon: 'refresh-ccw' },
                { title: 'Preguntas frecuentes', description: 'Respuestas rápidas a las dudas más comunes.', href: '/hc/preguntas-frecuentes', icon: 'help-circle' },
                { title: 'Política de privacidad', description: 'Cómo cuidamos y usamos tus datos.', href: '/hc/politicas-de-privacidad', icon: 'shield-check' },
                { title: 'Libro de reclamaciones', description: 'Registra una queja o un reclamo.', href: '/libro-de-reclamaciones', icon: 'book-open' },
            ],
        },
        comingSoon: {
            title: 'Muy pronto.',
            message: 'Estamos rediseñando nuestra plataforma para ofrecerte un catálogo superior. Síguenos en nuestras redes para estar al tanto de los lanzamientos.',
        },
    },
};

type Plain = Record<string, unknown>;

const isPlainObject = (value: unknown): value is Plain =>
    typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof Date);

/** Completa `stored` con `defaults`: solo los campos ausentes (undefined/null) toman el valor por defecto. */
export function mergeWithDefaults<T>(defaults: T, stored: unknown): T {
    if (!isPlainObject(defaults) || !isPlainObject(stored)) {
        return (stored === undefined || stored === null ? defaults : stored) as T;
    }
    const result: Plain = { ...defaults };
    for (const key of Object.keys(defaults)) {
        result[key] = mergeWithDefaults((defaults as Plain)[key], stored[key]);
    }
    return result as T;
}
