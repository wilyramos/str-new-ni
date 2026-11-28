// File: frontend/src/app/admin/content/page.tsx
import Link from "next/link";
import { FileText } from "lucide-react";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import { Button } from "@/components/ui/button";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import StoreContentForm from "@/features/store-settings/components/admin/StoreContentForm";

export default async function AdminStoreContentPage() {
    const settings = await getStoreSettings();

    return (
        <AdminPageWrapper
            title="Contenido de la tienda"
            description="Textos y bloques fijos: beneficios de la portada, preguntas frecuentes, ficha de producto y centro de ayuda."
            breadcrumbItems={[{ label: "Panel", href: "/admin" }]}
            breadcrumbCurrent="Contenido"
            contentWidth="xl"
            actions={
                <Button asChild variant="outline" size="sm">
                    <Link href="/admin/pages">
                        <FileText /> Páginas legales y de ayuda
                    </Link>
                </Button>
            }
        >
            <StoreContentForm initialSettings={settings} />
        </AdminPageWrapper>
    );
}
