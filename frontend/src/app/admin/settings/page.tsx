// File: frontend/src/app/admin/settings/page.tsx
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import StoreSettingsForm from "@/features/store-settings/components/admin/StoreSettingsForm";

const TABS = ["identity", "contact", "social", "theme", "seo", "features"] as const;

export default async function AdminStoreSettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
    const [settings, { tab }] = await Promise.all([getStoreSettings(), searchParams]);
    const initialTab = TABS.find((t) => t === tab) ?? "identity";

    return (
        <AdminPageWrapper
            title="Configuración de la tienda"
            description="Identidad, contacto, redes sociales, colores y SEO que se muestran en la tienda."
            breadcrumbItems={[{ label: "Panel", href: "/admin" }]}
            breadcrumbCurrent="Configuración"
            contentWidth="xl"
        >
            <StoreSettingsForm initialSettings={settings} initialTab={initialTab} />
        </AdminPageWrapper>
    );
}
