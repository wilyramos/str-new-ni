// File: frontend/src/features/page/public/CmsPage.tsx
// Páginas institucionales escritas en Panel → Páginas.

import type { Metadata } from "next";
import PageContainer from "@/components/layout/PageContainer";
import PageHeader from "@/components/layout/PageHeader";
import { sanitizeHtml } from "@/features/page/public/sanitize-html";
import type { PublicPage } from "@/features/page/public/public-page.service";

export function cmsPageMetadata(page: PublicPage): Metadata {
    return {
        title: page.seo?.metaTitle || page.title,
        description: page.seo?.metaDescription || undefined,
    };
}

export function cmsUpdatedLabel(page: PublicPage) {
    return page.updatedAt
        ? `Última actualización: ${new Date(page.updatedAt).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" })}`
        : undefined;
}

/** Cuerpo HTML de una página del panel, saneado (sin scripts, iframes ni manejadores de eventos). */
export function CmsContent({ html }: { html: string }) {
    return (
        <div
            className="prose prose-sm max-w-3xl text-text-secondary md:prose-base prose-headings:text-text-primary prose-a:text-text-primary prose-a:underline prose-strong:text-text-primary"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
        />
    );
}

/** Página del panel dentro de un layout con menú lateral (centro de ayuda, legales): sin contenedor propio. */
export function CmsSection({ page, breadcrumbs = [] }: { page: PublicPage; breadcrumbs?: { label: string; href: string }[] }) {
    return (
        <>
            <PageHeader title={page.title} subtitle={cmsUpdatedLabel(page)} breadcrumbs={breadcrumbs} />
            <CmsContent html={page.content} />
        </>
    );
}

/** Página completa (fuera de layouts con menú lateral). */
export default function CmsPage({ page, breadcrumbs = [] }: { page: PublicPage; breadcrumbs?: { label: string; href: string }[] }) {
    return (
        <PageContainer>
            <PageHeader title={page.title} subtitle={cmsUpdatedLabel(page)} breadcrumbs={breadcrumbs} />
            <CmsContent html={page.content} />
        </PageContainer>
    );
}
