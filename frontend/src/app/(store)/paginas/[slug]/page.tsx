// File: frontend/src/app/(store)/paginas/[slug]/page.tsx
// Páginas creadas en Panel → Páginas que no reemplazan una ruta fija de la tienda.

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getPublicPage } from "@/features/page/public/public-page.service";
import CmsPage, { cmsPageMetadata } from "@/features/page/public/CmsPage";
import { STORE_PAGE_ROUTES } from "@/features/page/public/store-pages";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const page = await getPublicPage((await params).slug);
    return page ? cmsPageMetadata(page) : { title: "Página no encontrada" };
}

export default async function StoreCmsPage({ params }: Props) {
    const { slug } = await params;

    // Una página reservada se ve en su ruta fija (evita contenido duplicado).
    const reserved = STORE_PAGE_ROUTES.find((r) => r.slug === slug);
    if (reserved) redirect(reserved.path);

    const page = await getPublicPage(slug);
    if (!page) notFound();
    return <CmsPage page={page} />;
}
