// File: frontend/src/features/store-settings/utils/store-settings.utils.ts
// Helpers puros (servidor y cliente) para usar la configuración de la tienda.

import { StoreSettings, THEME_FIELDS } from "@/features/store-settings/schemas/store-settings.schema";

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/** Enlace wa.me con mensaje; null si no hay número configurado. */
export function whatsappLink(settings: StoreSettings, message?: string): string | null {
    const phone = settings.contact.whatsappNumber.replace(/\D/g, "");
    if (!phone) return null;
    const text = message ?? settings.contact.whatsappMessage;
    return `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** "+51 987 654 321" a partir de "51987654321" (solo presentación). */
export function formatWhatsappNumber(number: string): string {
    const digits = number.replace(/\D/g, "");
    if (digits.length <= 9) return digits.replace(/(\d{3})(?=\d)/g, "$1 ");
    const local = digits.slice(-9);
    return `+${digits.slice(0, -9)} ${local.replace(/(\d{3})(?=\d)/g, "$1 ")}`;
}

/** Teléfono visible: el teléfono configurado o, si no, el WhatsApp formateado. */
export function displayPhone(settings: StoreSettings): string {
    return settings.contact.phone || (settings.contact.whatsappNumber ? formatWhatsappNumber(settings.contact.whatsappNumber) : "");
}

/** Correo para soporte: el de soporte o, si no, el general. */
export function supportEmail(settings: StoreSettings): string {
    return settings.contact.supportEmail || settings.contact.email;
}

/** Línea de localidad: "San Vicente de Cañete, Lima, Perú". */
export function addressLocality(settings: StoreSettings): string {
    const { city, region, country } = settings.contact.address;
    return [city, region, country].filter(Boolean).join(", ");
}

export type SocialNetwork = keyof StoreSettings["social"] | "whatsapp";

export const SOCIAL_LABELS: Record<SocialNetwork, string> = {
    facebook: "Facebook",
    instagram: "Instagram",
    tiktok: "TikTok",
    youtube: "YouTube",
    x: "X",
    whatsapp: "WhatsApp",
};

/** Redes configuradas (incluye WhatsApp si hay número), en orden fijo. */
export function socialLinks(settings: StoreSettings): { network: SocialNetwork; label: string; href: string }[] {
    const links: { network: SocialNetwork; label: string; href: string }[] = [];
    for (const network of ["facebook", "instagram", "tiktok", "youtube", "x"] as const) {
        const href = settings.social[network];
        if (href) links.push({ network, label: SOCIAL_LABELS[network], href });
    }
    const wa = whatsappLink(settings);
    if (wa) links.push({ network: "whatsapp", label: SOCIAL_LABELS.whatsapp, href: wa });
    return links;
}

/** URL pública canónica: la configurada, la del entorno o localhost. Sin "/" final. */
export function siteUrl(settings: StoreSettings): string {
    const url = settings.identity.siteUrl || process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    return url.replace(/\/+$/, "");
}

/**
 * Regla CSS que sobreescribe las variables de :root (globals.css) con los colores configurados.
 * Solo emite colores hex válidos, así el valor no puede romper la hoja de estilos.
 */
export function themeCss(theme: StoreSettings["theme"]): string {
    const declarations = THEME_FIELDS
        .map(({ key, cssVar }) => [cssVar, theme[key]] as const)
        .filter(([, value]) => HEX_COLOR.test(value))
        .map(([cssVar, value]) => `${cssVar}:${value};`)
        .join("");
    return declarations ? `:root{${declarations}}` : "";
}

/** Datos de la empresa para páginas legales (términos, devoluciones...). */
export function companyInfo(settings: StoreSettings) {
    const { identity, contact } = settings;
    return {
        nombre: identity.storeName,
        razonSocial: identity.legalName || identity.storeName,
        ruc: identity.taxId,
        direccion: contact.address.street,
        localidad: [contact.address.city, contact.address.region].filter(Boolean).join(" – "),
        pais: contact.address.country,
        telefono: displayPhone(settings),
        whatsappHref: whatsappLink(settings) ?? "",
        email: supportEmail(settings),
        horarioAtencion: contact.businessHours,
    };
}
