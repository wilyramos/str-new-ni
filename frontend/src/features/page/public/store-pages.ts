// File: frontend/src/features/page/public/store-pages.ts
// Qué página del CMS alimenta cada ruta fija de la tienda. Puro: sirve en servidor y cliente.

export interface StorePageRoute {
    slug: string;
    path: string;
    label: string;
    /** replace: la página del panel sustituye al texto por defecto. intro: se muestra arriba del contenido fijo. */
    mode?: "replace" | "intro";
}

/**
 * Páginas de la tienda que se pueden sustituir desde Panel → Páginas creando una página activa
 * con este slug. Si no existe, la tienda muestra el texto por defecto.
 */
export const STORE_PAGE_ROUTES: StorePageRoute[] = [
    { slug: "terminos-y-condiciones", path: "/terminos-y-condiciones", label: "Términos y condiciones" },
    { slug: "politicas-de-cambios-y-devoluciones", path: "/politicas-de-cambios-y-devoluciones", label: "Cambios y devoluciones" },
    { slug: "politicas-de-privacidad", path: "/politicas-de-privacidad", label: "Política de privacidad" },
    { slug: "cookies", path: "/cookies", label: "Política de cookies" },
    { slug: "garantias-y-devoluciones", path: "/hc/garantias-y-devoluciones", label: "Centro de ayuda · Garantías" },
    { slug: "proceso-de-compra", path: "/hc/proceso-de-compra", label: "Centro de ayuda · Proceso de compra" },
    { slug: "contacto-y-soporte", path: "/hc/contacto-y-soporte", label: "Centro de ayuda · Contacto (introducción)", mode: "intro" },
    { slug: "preguntas-frecuentes", path: "/hc/preguntas-frecuentes", label: "Centro de ayuda · Preguntas frecuentes (introducción)", mode: "intro" },
];

/** URL pública de una página del CMS: su ruta fija si es reservada; si no, /paginas/<slug>. */
export function storeUrlForSlug(slug: string): string {
    return STORE_PAGE_ROUTES.find((r) => r.slug === slug)?.path ?? `/paginas/${slug}`;
}
