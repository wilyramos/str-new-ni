// File: frontend/src/app/(store)/hc/page.tsx
// Índice del centro de ayuda. Título, subtítulo y temas: Panel → Contenido de la tienda → Ayuda y otros.
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import ContentIcon from "@/features/store-settings/components/ContentIcon";
import HelpContactBlock from "@/features/help-center/components/HelpContactBlock";
import { useStoreSettings } from "@/features/store-settings/components/StoreSettingsProvider";

export default function PageCentroAyuda() {
    const { identity, content } = useStoreSettings();
    const { title, subtitle, topics } = content.helpCenter;

    return (
        <>
            <PageHeader
                title={title || "Centro de ayuda"}
                subtitle={subtitle || `Estamos aquí para ayudarte con tus compras en ${identity.storeName}.`}
            />

            {topics.length > 0 && (
                <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {topics.map((topic) => (
                        <li key={`${topic.href}-${topic.title}`}>
                            <Link
                                href={topic.href}
                                className="group flex h-full flex-col gap-4 rounded-2xl border border-border-primary p-5 transition-colors hover:border-text-primary"
                            >
                                <span className="flex size-10 items-center justify-center rounded-full bg-surface-secondary text-text-primary">
                                    <ContentIcon name={topic.icon} className="size-5" />
                                </span>
                                <span className="flex-1">
                                    <span className="block text-base font-semibold text-text-primary">{topic.title}</span>
                                    {topic.description && <span className="mt-1 block text-sm text-text-secondary">{topic.description}</span>}
                                </span>
                                <span className="inline-flex items-center gap-1 text-sm font-medium text-text-primary">
                                    Ver más <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}

            <HelpContactBlock />
        </>
    );
}
