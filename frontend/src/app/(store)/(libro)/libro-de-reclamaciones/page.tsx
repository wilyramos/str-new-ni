// File: app/(store)/libro-de-reclamaciones/page.tsx

import { Metadata } from "next";
import ClaimForm from "@/components/claim/ClaimForm";
import { Muted } from "@/components/ui/typography";
import PageContainer from "@/components/layout/PageContainer";
import PageHeader from "@/components/layout/PageHeader";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import { companyInfo } from "@/features/store-settings/utils/store-settings.utils";

export async function generateMetadata(): Promise<Metadata> {
    const { storeName } = (await getStoreSettings()).identity;
    return {
        title: "Libro de reclamaciones",
        description: `Libro de Reclamaciones Virtual de ${storeName}, conforme a la Ley N.° 29571 - Código de Protección y Defensa del Consumidor.`,
    };
}

export default async function LibroReclamacionesPage() {
    // Datos del proveedor: Panel → Configuración (razón social, RUC y dirección).
    const company = companyInfo(await getStoreSettings());
    const COMPANY_INFO = {
        nombre: company.razonSocial,
        ruc: company.ruc || "—",
        direccion: [company.direccion, company.localidad].filter(Boolean).join(", ") || "—",
    };
    return (
        <PageContainer as="main">
            <PageHeader title="Libro de reclamaciones" subtitle="Libro de Reclamaciones Virtual." />
            <div className="mb-10 max-w-3xl space-y-4">
                <Muted className="font-medium">
                    Conforme a la Ley N.° 29571 – Código de Protección y Defensa del Consumidor y al Reglamento del Libro de Reclamaciones aprobado mediante D.S. N.° 011-2011-PCM.
                </Muted>

                <div className="rounded-lg border border-border-primary bg-surface-secondary/50 p-5 text-left text-xs font-medium leading-relaxed space-y-3 text-text-tertiary">
                    <p className="text-text-primary font-bold border-b border-border-primary/50 pb-2 mb-3">
                        Proveedor: {COMPANY_INFO.nombre} | RUC: {COMPANY_INFO.ruc} | Dirección: {COMPANY_INFO.direccion}
                    </p>
                    
                    <p className="text-text-primary">
                        Este establecimiento cuenta con un Libro de Reclamaciones Virtual a disposición de los consumidores, 
                        donde podrá registrar sus reclamos o quejas respecto a los productos o servicios ofrecidos por {COMPANY_INFO.nombre}.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <p>
                            <strong className="text-text-primary uppercase tracking-wider block text-[11px]">Reclamo:</strong> 
                            Disconformidad relacionada con los productos o servicios adquiridos en nuestra plataforma.
                        </p>
                        <p>
                            <strong className="text-text-primary uppercase tracking-wider block text-[11px]">Queja:</strong> 
                            Disconformidad no relacionada a los productos o servicios; o malestar respecto a la atención brindada al público.
                        </p>
                    </div>

                    <p>
                        La formulación del reclamo o queja no impide acudir a otras vías de solución de controversias ni constituye una denuncia ante el INDECOPI.
                    </p>

                    <p>
                        El proveedor deberá brindar respuesta al reclamo o queja en un plazo máximo de <strong>quince (15) días hábiles</strong>, 
                        improrrogables, conforme a la normativa legal vigente.
                    </p>

                    <p>
                        El tratamiento de los datos personales proporcionados se realizará estrictamente conforme a la Ley N.° 29733 – Ley de Protección de Datos Personales.
                    </p>
                </div>
            </div>

            <section className="max-w-3xl">
                <ClaimForm />
            </section>
        </PageContainer>
    );
}