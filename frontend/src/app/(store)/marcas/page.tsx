// File: frontend/src/app/(store)/marcas/page.tsx
// Diseñadores A–Z: todas las marcas activas agrupadas por inicial, con índice de letras.

import type { Metadata } from "next";
import Link from "next/link";
import { getActiveBrands } from "@/features/brand/services/brands";
import { routes } from "@/lib/routes";
import PageContainer from "@/components/layout/PageContainer";
import PageHeader from "@/components/layout/PageHeader";

export const metadata: Metadata = {
    title: "Diseñadores",
    description: "Descubre todas las marcas y diseñadores disponibles en nuestra tienda.",
};

/** Inicial normalizada: "Á" → "A"; números y símbolos → "#". */
function initialOf(name: string) {
    const letter = name.trim().charAt(0).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
    return /[A-Z]/.test(letter) ? letter : "#";
}

const ALPHABET = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

export default async function DesignersPage() {
    const brands = await getActiveBrands();

    const groups = new Map<string, typeof brands>();
    for (const b of [...brands].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))) {
        const key = initialOf(b.nombre);
        groups.set(key, [...(groups.get(key) ?? []), b]);
    }

    return (
        <PageContainer>
            <PageHeader title="Diseñadores" subtitle={`${brands.length} marcas disponibles`} />

            {/* Índice de letras */}
            <nav aria-label="Índice alfabético" className="sticky top-14 z-10 -mx-4 mb-10 overflow-x-auto border-y border-border-primary bg-surface-primary/95 px-4 backdrop-blur md:top-28 md:mx-0 md:px-0">
                <ul className="flex min-w-max gap-1 py-3">
                    {ALPHABET.map((letter) => {
                        const enabled = groups.has(letter);
                        return (
                            <li key={letter}>
                                {enabled ? (
                                    <a href={`#letra-${letter}`} className="flex size-8 items-center justify-center rounded-md text-sm font-medium text-text-primary hover:bg-surface-secondary">
                                        {letter}
                                    </a>
                                ) : (
                                    <span className="flex size-8 items-center justify-center text-sm text-text-disabled">{letter}</span>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {brands.length === 0 ? (
                <p className="py-16 text-center text-sm text-text-secondary">Aún no hay marcas publicadas.</p>
            ) : (
                <div className="space-y-12">
                    {[...groups.entries()].map(([letter, items]) => (
                        <section key={letter} id={`letra-${letter}`} className="scroll-mt-44 border-t border-border-primary pt-6 md:grid md:grid-cols-[120px_1fr]">
                            <h2 className="mb-4 text-2xl font-semibold text-text-primary md:mb-0">{letter}</h2>
                            <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
                                {items.map((b) => (
                                    <li key={b._id}>
                                        <Link href={routes.catalog({ brand: b.slug })} className="text-sm text-text-secondary hover:text-text-primary hover:underline">
                                            {b.nombre}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            )}
        </PageContainer>
    );
}
