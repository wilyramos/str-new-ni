// File: frontend/src/app/(store)/(legal)/layout.tsx
// Páginas legales: menú lateral + contenido, dentro del contenedor común.

import PageContainer from "@/components/layout/PageContainer";
import SectionNav from "@/components/layout/SectionNav";
import { STORE_PAGE_ROUTES } from "@/features/page/public/store-pages";

const LEGAL_PATHS = ["/terminos-y-condiciones", "/politicas-de-privacidad", "/politicas-de-cambios-y-devoluciones", "/cookies"];

export default function LegalLayout({ children }: { children: React.ReactNode }) {
    const items = LEGAL_PATHS.map((path) => ({
        href: path,
        label: STORE_PAGE_ROUTES.find((r) => r.path === path)?.label ?? path,
    }));
    items.push({ href: "/libro-de-reclamaciones", label: "Libro de reclamaciones" });

    return (
        <PageContainer className="lg:grid lg:grid-cols-12 lg:gap-10">
            <aside className="lg:col-span-3 xl:col-span-2">
                <SectionNav title="Información legal" items={items} />
            </aside>
            <div className="min-w-0 lg:col-span-9 xl:col-span-10">{children}</div>
        </PageContainer>
    );
}
