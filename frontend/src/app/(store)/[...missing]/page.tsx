// File: frontend/src/app/(store)/[...missing]/page.tsx
import Link from "next/link";
import PageContainer from "@/components/layout/PageContainer";

export default function NotFoundPage() {
    return (
        <PageContainer className="flex flex-col items-center py-20 text-center">
            <p className="text-sm font-medium text-text-tertiary">Error 404</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-text-primary md:text-[32px]">No encontramos esta página</h1>
            <p className="mt-3 max-w-md text-sm text-text-secondary">Puede que el enlace sea antiguo o que la página se haya movido.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
                <Link href="/" className="inline-flex h-11 items-center rounded-lg bg-button-primary-bg px-6 text-sm font-medium text-button-primary-text hover:bg-button-primary-hover">
                    Volver al inicio
                </Link>
                <Link href="/catalogo" className="inline-flex h-11 items-center rounded-lg border border-border-primary px-6 text-sm font-medium text-text-primary hover:border-text-primary">
                    Ver catálogo
                </Link>
            </div>
        </PageContainer>
    );
}
