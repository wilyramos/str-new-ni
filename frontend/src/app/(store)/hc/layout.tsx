// File: frontend/app/(store)/hc/layout.tsx

import React from "react";
import PageContainer from "@/components/layout/PageContainer";
import HelpCenterNav from "@/features/help-center/components/HelpCenterNav";
import type { Metadata } from "next";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";

export async function generateMetadata(): Promise<Metadata> {
    const storeName = (await getStoreSettings()).identity.storeName;
    return {
        title: "Centro de Ayuda",
        description:
            `Encuentra soporte, políticas de compra, garantías, devoluciones y ayuda en ${storeName}. Atención personalizada y respuestas rápidas a tus consultas.`,
        keywords: [
            storeName,
            "centro de ayuda",
            "soporte",
            "garantías",
            "devoluciones",
            "preguntas frecuentes",
            "contacto",
            "proceso de compra",
            "tienda online Perú",
            "atención al cliente"
        ],
        openGraph: {
            title: `Centro de Ayuda | ${storeName}`,
            description:
                `Soporte y soluciones rápidas para tus compras en ${storeName}. Revisa garantías, devoluciones, políticas, contacto y más.`,
            url: "/hc",
            siteName: storeName,
            type: "website",
            images: [
                {
                    url: "/og-image.jpg",
                    width: 1200,
                    height: 630,
                    alt: `Centro de Ayuda ${storeName}`
                },
            ],
        },
        robots: {
            index: true,
            follow: true,
        },
        authors: [{ name: storeName }],
        creator: storeName,
        publisher: storeName,
    };
}

/** Centro de ayuda: menú lateral (temas configurables) + contenido, dentro del contenedor común. */
export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <PageContainer className="lg:grid lg:grid-cols-12 lg:gap-10">
            <aside className="lg:col-span-3 xl:col-span-2">
                <HelpCenterNav />
            </aside>
            <div className="min-w-0 lg:col-span-9 xl:col-span-10">{children}</div>
        </PageContainer>
    );
}
