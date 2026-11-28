// File: frontend/app/admin/pages/new/page.tsx

import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import CreatePageForm from "@/features/page/page/admin/CreatePageForm";

export default async function AdminNewPage({ searchParams }: { searchParams: Promise<{ slug?: string; title?: string }> }) {
    const { slug, title } = await searchParams;
    // Desde "Páginas de la tienda": crea la página que reemplaza una ruta fija.
    const prefill = slug ? { slug, title: title ?? "" } : undefined;
    return (
        <AdminPageWrapper
            title="Nueva página"
            breadcrumbItems={[
                { label: "Panel", href: "/admin" },
                { label: "Páginas", href: "/admin/pages" }
            ]}
            breadcrumbCurrent="Nueva Página"
            showBackButton={true}
        >
            <div className="max-w-7xl mx-auto">
                <CreatePageForm prefill={prefill} />
            </div>
        </AdminPageWrapper>
    );
}