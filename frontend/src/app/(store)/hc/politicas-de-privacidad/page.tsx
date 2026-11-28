import type { Metadata } from "next";
import {
    User,
    Lock,
    Mail,
    Eye,
    FileCheck,
    ArrowRight
} from "lucide-react";
import Link from "next/link";
import { H2, H3, Muted, Small } from "@/components/ui/typography";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import { supportEmail } from "@/features/store-settings/utils/store-settings.utils";
import { getPublicPage } from "@/features/page/public/public-page.service";
import { CmsSection, cmsPageMetadata } from "@/features/page/public/CmsPage";
import PageHeader from "@/components/layout/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
    const cmsPage = await getPublicPage("politicas-de-privacidad");
    if (cmsPage) return cmsPageMetadata(cmsPage);
    const storeName = (await getStoreSettings()).identity.storeName;
    return {
        title: "Políticas de Privacidad",
        description: `Conoce cómo ${storeName} recopila, utiliza y protege tu información personal con total transparencia.`,
        alternates: { canonical: "/hc/politicas-de-privacidad" },
    };
}

export default async function PoliticasPrivacidadPage() {
    // Contenido editable en Panel → Páginas (slug "politicas-de-privacidad"). Sin página activa: texto por defecto.
    const cmsPage = await getPublicPage("politicas-de-privacidad");
    if (cmsPage) return <CmsSection page={cmsPage} breadcrumbs={[{ label: "Centro de ayuda", href: "/hc" }]} />;

    const settings = await getStoreSettings();
    const email = supportEmail(settings);
    const secciones = [
        {
            icon: User,
            title: "Información que recopilamos",
            items: ["Nombre y apellidos", "Correo electrónico", "Número de teléfono", "Dirección de envío", "Historial de compras"]
        },
        {
            icon: FileCheck,
            title: "¿Para qué la utilizamos?",
            items: ["Procesar tus compras y pagos", "Coordinar envíos y entregas", "Brindarte soporte personalizado", "Enviar notificaciones sobre tu pedido", "Mejorar tu experiencia de compra"]
        },
        {
            icon: Eye,
            title: "Tus derechos",
            items: ["Acceder a tus datos personales", "Solicitar corrección o actualización", "Pedir la eliminación de tu información", "Retirar tu consentimiento"]
        }
    ];

    return (
        <section className="max-w-4xl">
            
            {/* --- CABECERA EDITORIAL --- */}
            <PageHeader title="Política de privacidad" subtitle="Cómo protegemos, usamos y guardamos tus datos personales." breadcrumbs={[{ label: "Centro de ayuda", href: "/hc" }]} />

            <div className="grid gap-4">
                
                {/* --- BLOQUES DE INFORMACIÓN --- */}
                <div className="grid md:grid-cols-2 gap-4">
                    {secciones.map((sec, idx) => (
                        <div key={idx} className="bg-surface-primary border border-border-primary/60 rounded-sm p-6 md:p-8">
                            <div className="w-8 h-8 rounded-sm bg-surface-secondary border border-border-primary flex items-center justify-center mb-5 text-text-tertiary/80">
                                <sec.icon size={16} />
                            </div>
                            <H3 className="text-sm font-bold mb-4 tracking-tight">
                                {sec.title}
                            </H3>
                            <ul className="space-y-2.5">
                                {sec.items.map((item, i) => (
                                    <li key={i} className="flex items-center gap-2 text-xs md:text-sm text-text-tertiary font-medium">
                                        <div className="w-1 h-1 rounded-full bg-brand-accent shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}

                    {/* --- BLOQUE: PROTECCIÓN DE DATOS (DESTACADO) --- */}
                    <div className="bg-surface-primary border border-border-primary/60 rounded-sm p-6 md:p-8 flex flex-col justify-between">
                        <div>
                            <div className="w-8 h-8 rounded-sm bg-surface-secondary border border-border-primary flex items-center justify-center mb-5 text-brand-accent">
                                <Lock size={16} />
                            </div>
                            <H3 className="text-sm font-bold mb-3 tracking-tight">Protección de datos</H3>
                            <Muted className="text-xs md:text-sm text-text-tertiary leading-relaxed font-medium">
                                Implementamos medidas de seguridad avanzadas. Tus datos jamás serán vendidos ni compartidos con terceros, salvo para el procesamiento logístico de tus pedidos.
                            </Muted>
                        </div>
                        <div className="mt-6 text-brand-accent text-[10px] font-bold uppercase tracking-wider">
                            Seguridad de nivel bancario
                        </div>
                    </div>
                </div>

                {/* --- SECCIÓN: CONTACTO --- */}
                <div className="mt-2 p-6 md:p-8 rounded-sm border border-border-primary/60 bg-surface-secondary">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-start">
                        <div>
                            <H2 className="text-base font-bold border-none pb-0 mb-1 tracking-tight">
                                Ejerce tus derechos
                            </H2>
                            <Muted className="text-xs text-text-tertiary font-medium">
                                ¿Deseas actualizar o eliminar tu información? Contáctanos.
                            </Muted>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
                            {email && (
                                <a href={`mailto:${email}`} className="flex items-center justify-center gap-2 px-4 py-2 bg-surface-primary rounded-full border border-border-primary text-[11px] font-bold text-text-primary hover:bg-surface-secondary transition-colors outline-none">
                                    <Mail size={14} className="text-text-tertiary" />
                                    {email}
                                </a>
                            )}
                            <Link href="/hc/contacto-y-soporte" className="flex items-center justify-center gap-1.5 px-4 py-2 bg-brand-primary text-text-inverse rounded-full text-[11px] font-bold hover:bg-brand-accent hover:text-text-inverse transition-colors outline-none">
                                <span>Centro de Soporte</span>
                                <ArrowRight size={12} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- FOOTER --- */}
            <footer className="mt-16 text-center">
                <Link
                    href="/"
                    className="inline-flex items-center justify-center px-8 py-3 bg-surface-secondary text-text-primary border border-border-primary/60 rounded-full font-semibold text-xs hover:bg-surface-primary hover:border-border-strong/40 transition-colors outline-none"
                >
                    Volver al inicio
                </Link>
                <Small className="mt-6 text-[9px] text-text-tertiary/60 font-bold tracking-[0.2em] uppercase block">
                    {settings.identity.storeName} · Privacidad y Confianza
                </Small>
            </footer>
        </section>
    );
}