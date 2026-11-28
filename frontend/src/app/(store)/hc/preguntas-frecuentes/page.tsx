// File: frontend/src/app/(store)/hc/preguntas-frecuentes/page.tsx
// Preguntas: Panel → Contenido de la tienda → Preguntas frecuentes.
// Introducción opcional: Panel → Páginas, slug "preguntas-frecuentes".
import type { Metadata } from "next";
import PageHeader from "@/components/layout/PageHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import { getPublicPage } from "@/features/page/public/public-page.service";
import { CmsContent, cmsPageMetadata } from "@/features/page/public/CmsPage";
import HelpContactBlock from "@/features/help-center/components/HelpContactBlock";

const HC_CRUMBS = [{ label: "Centro de ayuda", href: "/hc" }];

export async function generateMetadata(): Promise<Metadata> {
    const intro = await getPublicPage("preguntas-frecuentes");
    return intro ? cmsPageMetadata(intro) : { title: "Preguntas frecuentes", description: "Respuestas a las dudas más comunes sobre compras, envíos y devoluciones." };
}

export default async function PreguntasFrecuentesPage() {
    const [{ content }, intro] = await Promise.all([getStoreSettings(), getPublicPage("preguntas-frecuentes")]);
    const faqs = content.faqs;

    return (
        <>
            <PageHeader
                title={intro?.title || "Preguntas frecuentes"}
                subtitle={intro ? undefined : "Todo lo que necesitas saber sobre tus compras."}
                breadcrumbs={HC_CRUMBS}
            />

            {intro && (
                <div className="mb-10">
                    <CmsContent html={intro.content} />
                </div>
            )}

            {faqs.length === 0 ? (
                <p className="rounded-2xl bg-surface-secondary p-6 text-sm text-text-secondary">Pronto publicaremos las preguntas más frecuentes.</p>
            ) : (
                <Accordion type="single" collapsible className="max-w-3xl border-t border-border-primary">
                    {faqs.map((faq, index) => (
                        <AccordionItem key={index} value={`faq-${index}`} className="border-b border-border-primary">
                            <AccordionTrigger className="py-5 text-left text-base font-medium text-text-primary hover:no-underline">
                                {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="whitespace-pre-line pb-5 text-sm leading-relaxed text-text-secondary">
                                {faq.answer}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            )}

            <HelpContactBlock title="¿No encuentras tu respuesta?" />
        </>
    );
}
