"use client";
// File: frontend/src/features/help-center/components/HelpCenterNav.tsx
// Menú del centro de ayuda: inicio de la sección + temas configurados en
// Panel → Contenido de la tienda → Ayuda y otros.

import SectionNav from "@/components/layout/SectionNav";
import ContentIcon from "@/features/store-settings/components/ContentIcon";
import { useStoreSettings } from "@/features/store-settings/components/StoreSettingsProvider";

export default function HelpCenterNav() {
    const { content } = useStoreSettings();
    const { title, topics } = content.helpCenter;

    return (
        <SectionNav
            title={title || "Centro de ayuda"}
            items={[
                { label: "Inicio", href: "/hc", icon: <ContentIcon name="help-circle" className="size-4" /> },
                ...topics.map((t) => ({ label: t.title, href: t.href, icon: <ContentIcon name={t.icon} className="size-4" /> })),
            ]}
        />
    );
}
