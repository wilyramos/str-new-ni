import { ShieldCheck, Undo2, PackageCheck, AlertCircle } from "lucide-react";
import { FaWhatsapp, FaEnvelope } from "react-icons/fa";
import type { Metadata } from "next";
import { H2, H3, Muted } from "@/components/ui/typography";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import { displayPhone, supportEmail, whatsappLink } from "@/features/store-settings/utils/store-settings.utils";
import { getPublicPage } from "@/features/page/public/public-page.service";
import { CmsSection, cmsPageMetadata } from "@/features/page/public/CmsPage";
import PageHeader from "@/components/layout/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
    const cmsPage = await getPublicPage("garantias-y-devoluciones");
    if (cmsPage) return cmsPageMetadata(cmsPage);
    const storeName = (await getStoreSettings()).identity.storeName;
    return {
        title: "Garantías y Devoluciones",
        description: `Consulta las políticas de garantías y devoluciones de ${storeName}. Conoce los plazos y requisitos.`,
        alternates: { canonical: "/hc/garantias-y-devoluciones" },
    };
}

export default async function GarantiasDevolucionesPage() {
    // Contenido editable en Panel → Páginas (slug "garantias-y-devoluciones"). Sin página activa: texto por defecto.
    const cmsPage = await getPublicPage("garantias-y-devoluciones");
    if (cmsPage) return <CmsSection page={cmsPage} breadcrumbs={[{ label: "Centro de ayuda", href: "/hc" }]} />;

    const settings = await getStoreSettings();
    const waHref = whatsappLink(settings);
    const email = supportEmail(settings);
    return (
        <section className="max-w-4xl">
            
            {/* --- CABECERA EDITORIAL --- */}
            <PageHeader title="Garantías y devoluciones" subtitle="Transparencia en cada paso: plazos, condiciones y cómo solicitarlo." breadcrumbs={[{ label: "Centro de ayuda", href: "/hc" }]} />

            <div className="grid gap-6">
                
                {/* --- SECCIÓN: DESISTIMIENTO --- */}
                <div className="bg-surface-primary border border-border-primary/60 rounded-sm p-6 md:p-10 flex flex-col md:flex-row gap-6 items-start">
                    <div className="flex-shrink-0 w-10 h-10 rounded-sm bg-surface-secondary border border-border-primary flex items-center justify-center text-text-primary">
                        <Undo2 size={18} />
                    </div>
                    <div className="flex-1">
                        <H2 className="text-xl font-bold border-none pb-0 mb-3 tracking-tight">
                            Derecho de Desistimiento
                        </H2>
                        <Muted className="text-xs md:text-sm text-text-tertiary leading-relaxed mb-4 font-medium">
                            Tienes hasta <strong className="font-bold text-text-primary">3 días hábiles</strong> tras la entrega para solicitar un cambio o devolución. Para que proceda, el producto debe estar totalmente nuevo, sellado en su empaque original y sin rastros de activación.
                        </Muted>
                        <div className="flex items-center gap-2 p-3 bg-status-error/5 rounded-sm border border-status-error/10">
                            <AlertCircle className="w-3.5 h-3.5 text-status-error flex-shrink-0" />
                            <p className="text-[10px] font-bold text-status-error uppercase tracking-wider">
                                No aplica para productos usados, activados o con sellos rotos.
                            </p>
                        </div>
                    </div>
                </div>

                {/* --- SECCIÓN: CONDICIONES (GRID) --- */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-surface-primary border border-border-primary/60 rounded-sm p-6 md:p-8">
                        <H3 className="text-sm font-bold mb-4 flex items-center gap-2 tracking-tight">
                            <PackageCheck className="text-brand-accent" size={16} />
                            Requisitos básicos
                        </H3>
                        <ul className="space-y-3 text-xs md:text-sm text-text-tertiary font-medium">
                            <li className="flex gap-2">
                                <span className="text-brand-accent">•</span>
                                Producto sin señales de uso o manipulación.
                            </li>
                            <li className="flex gap-2">
                                <span className="text-brand-accent">•</span>
                                Caja, sellos y accesorios originales al 100%.
                            </li>
                            <li className="flex gap-2">
                                <span className="text-brand-accent">•</span>
                                Presentar comprobante de pago.
                            </li>
                        </ul>
                    </div>

                    <div className="bg-surface-primary border border-border-primary/60 rounded-sm p-6 md:p-8">
                        <H3 className="text-sm font-bold mb-4 flex items-center gap-2 tracking-tight">
                            <ShieldCheck className="text-status-error" size={16} />
                            No están cubiertos
                        </H3>
                        <ul className="space-y-3 text-xs md:text-sm text-text-tertiary font-medium">
                            <li className="flex gap-2">
                                <span className="text-status-error">•</span>
                                Daños por caídas, humedad o sobrecargas eléctricas.
                            </li>
                            <li className="flex gap-2">
                                <span className="text-status-error">•</span>
                                Equipos con manipulación de software no oficial.
                            </li>
                            <li className="flex gap-2">
                                <span className="text-status-error">•</span>
                                Productos de higiene (como audífonos) abiertos.
                            </li>
                        </ul>
                    </div>
                </div>

                {/* --- SECCIÓN: PROCESO --- */}
                <div className="bg-surface-primary border border-border-primary/60 rounded-sm p-6 md:p-10">
                    <H2 className="text-xl font-bold border-none pb-0 mb-8 tracking-tight">
                        ¿Cómo iniciar el proceso?
                    </H2>
                    <div className="grid md:grid-cols-3 gap-6 md:gap-8">
                        {[
                            "Contáctanos vía WhatsApp adjuntando fotos de tu pedido.",
                            "Evaluaremos técnicamente el producto (3-7 días hábiles).",
                            "Tras la validación, procesamos tu cambio o reembolso."
                        ].map((text, i) => (
                            <div key={i} className="space-y-1.5">
                                <span className="text-brand-accent font-bold text-base">0{i + 1}</span>
                                <Muted className="text-xs text-text-tertiary leading-relaxed font-medium">{text}</Muted>
                            </div>
                        ))}
                    </div>
                </div>

                {/* --- SECCIÓN: CONTACTO --- */}
                <section className="mt-4 p-6 md:p-8 rounded-sm border border-border-primary/60 bg-surface-secondary flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                        <H3 className="text-base font-bold mb-1 tracking-tight">¿Necesitas asistencia?</H3>
                        <Muted className="text-xs text-text-tertiary font-medium">Nuestros especialistas responderán a la brevedad.</Muted>
                    </div>
                    
                    <div className="flex flex-wrap gap-2.5">
                        {waHref && (
                            <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 bg-surface-primary border border-border-primary/80 rounded-full text-[11px] font-bold text-text-primary hover:bg-surface-secondary transition-colors outline-none">
                                <FaWhatsapp className="text-status-success-text" size={14} />
                                {displayPhone(settings)}
                            </a>
                        )}
                        {email && (
                            <a href={`mailto:${email}`} className="flex items-center gap-2 px-4 py-2 bg-surface-primary border border-border-primary/80 rounded-full text-[11px] font-bold text-text-primary hover:bg-surface-secondary transition-colors outline-none">
                                <FaEnvelope className="text-text-tertiary" size={12} />
                                {email}
                            </a>
                        )}
                    </div>
                </section>
            </div>

          
        </section>
    );
}