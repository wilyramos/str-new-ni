// File: frontend/src/app/(store)/hc/contacto-y-soporte/page.tsx
// Canales: Panel → Configuración → Contacto. Introducción opcional: Panel → Páginas, slug "contacto-y-soporte".
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import PageHeader from "@/components/layout/PageHeader";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import { getPublicPage } from "@/features/page/public/public-page.service";
import { CmsContent, cmsPageMetadata } from "@/features/page/public/CmsPage";
import {
    addressLocality,
    displayPhone,
    supportEmail,
    whatsappLink,
} from "@/features/store-settings/utils/store-settings.utils";

const HC_CRUMBS = [{ label: "Centro de ayuda", href: "/hc" }];

export async function generateMetadata(): Promise<Metadata> {
    const intro = await getPublicPage("contacto-y-soporte");
    return intro ? cmsPageMetadata(intro) : { title: "Contacto y soporte", description: "Escríbenos por WhatsApp o correo, o visítanos en tienda." };
}

type Channel = { title: string; value: string; detail?: string; href?: string; external?: boolean; icon: React.ReactNode };

export default async function ContactoSoportePage() {
    const [settings, intro] = await Promise.all([getStoreSettings(), getPublicPage("contacto-y-soporte")]);
    const { contact } = settings;
    const wa = whatsappLink(settings);
    const email = supportEmail(settings);
    const locality = addressLocality(settings);
    const phone = displayPhone(settings);

    // Solo los canales configurados en el panel.
    const channels = [
        wa && { title: "WhatsApp", value: phone || "Escríbenos", detail: "Respuesta rápida por chat.", href: wa, external: true, icon: <FaWhatsapp className="size-5" /> },
        email && { title: "Correo electrónico", value: email, detail: "Consultas sobre productos y pedidos.", href: `mailto:${email}`, icon: <Mail className="size-5" /> },
        contact.phone && !wa && { title: "Teléfono", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}`, icon: <Phone className="size-5" /> },
        (contact.address.street || locality) && {
            title: "Tienda",
            value: contact.address.street || locality,
            detail: contact.address.street ? locality : undefined,
            href: contact.address.mapsUrl || undefined,
            external: true,
            icon: <MapPin className="size-5" />,
        },
        contact.businessHours && { title: "Horario de atención", value: contact.businessHours, icon: <Clock className="size-5" /> },
    ].filter(Boolean) as Channel[];

    return (
        <>
            <PageHeader
                title={intro?.title || "Contacto y soporte"}
                subtitle={intro ? undefined : "Estamos aquí para ayudarte. Elige el canal que prefieras."}
                breadcrumbs={HC_CRUMBS}
            />

            {intro && (
                <div className="mb-10">
                    <CmsContent html={intro.content} />
                </div>
            )}

            {channels.length === 0 ? (
                <p className="rounded-2xl bg-surface-secondary p-6 text-sm text-text-secondary">Pronto publicaremos nuestros canales de contacto.</p>
            ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                    {channels.map((c) => {
                        const body = (
                            <>
                                <span className="flex size-10 items-center justify-center rounded-full bg-surface-secondary text-text-primary">{c.icon}</span>
                                <span>
                                    <span className="block text-xs font-medium uppercase tracking-wider text-text-tertiary">{c.title}</span>
                                    <span className="mt-1 block text-base font-semibold text-text-primary">{c.value}</span>
                                    {c.detail && <span className="mt-0.5 block text-sm text-text-secondary">{c.detail}</span>}
                                </span>
                            </>
                        );
                        const className = "flex h-full items-start gap-4 rounded-2xl border border-border-primary p-5";
                        return (
                            <li key={c.title}>
                                {c.href ? (
                                    <a
                                        href={c.href}
                                        {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                                        className={`${className} transition-colors hover:border-text-primary`}
                                    >
                                        {body}
                                    </a>
                                ) : (
                                    <div className={className}>{body}</div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </>
    );
}
