"use client";
// File: frontend/src/features/help-center/components/HelpContactBlock.tsx
// "¿Necesitas más ayuda?": canales reales de contacto configurados en la tienda.

import { Mail } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useStoreSettings } from "@/features/store-settings/components/StoreSettingsProvider";
import { supportEmail, whatsappLink } from "@/features/store-settings/utils/store-settings.utils";

export default function HelpContactBlock({ title = "¿Necesitas más ayuda?" }: { title?: string }) {
    const settings = useStoreSettings();
    const wa = whatsappLink(settings);
    const email = supportEmail(settings);
    if (!wa && !email) return null;

    return (
        <section className="mt-12 flex flex-col gap-5 rounded-2xl bg-surface-secondary p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <div>
                <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
                <p className="mt-1 text-sm text-text-secondary">
                    Escríbenos y te responderemos lo antes posible.
                    {settings.contact.businessHours && ` Horario: ${settings.contact.businessHours}.`}
                </p>
            </div>
            <div className="flex flex-wrap gap-2">
                {wa && (
                    <a
                        href={wa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center gap-2 rounded-lg bg-button-primary-bg px-5 text-sm font-medium text-button-primary-text transition-colors hover:bg-button-primary-hover"
                    >
                        <FaWhatsapp className="size-4" /> WhatsApp
                    </a>
                )}
                {email && (
                    <a
                        href={`mailto:${email}`}
                        className="inline-flex h-11 items-center gap-2 rounded-lg border border-border-primary bg-surface-primary px-5 text-sm font-medium text-text-primary transition-colors hover:border-text-primary"
                    >
                        <Mail className="size-4" /> {email}
                    </a>
                )}
            </div>
        </section>
    );
}
