// File: frontend/app/%28store%29/categorias/page.tsx

import { Metadata } from "next";
import { getRootCategories } from "@/features/category/services/category-v3.service";
import CategoryCard from "@/features/category/components/category/category-card";
import Link from "next/link";
import React from "react";
import { routes } from "@/lib/routes";
import PageContainer from "@/components/layout/PageContainer";
import PageHeader from "@/components/layout/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: "Categorías",
        description:
            "Explora todas nuestras categorías principales y encuentra productos específicos organizados para ti.",
        alternates: {
            canonical: `${process.env.NEXT_PUBLIC_BASE_URL}/categorias`,
        },
    };
}

export default async function CategoriesPage() {
    // Se cambia getAllSubcategories por getRootCategories para estructurar desde la raíz
    const categories = await getRootCategories();

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Categorías de Productos",
        itemListElement: categories.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${process.env.NEXT_PUBLIC_BASE_URL}/categoria/${c.slug}`,
        })),
    };

    return (
        <PageContainer as="main">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
                <PageHeader
                    title="Categorías"
                    subtitle="Navega por nuestras categorías principales y descubre todo el catálogo."
                />

                {/* Grid */}
                <section>
                    <h2 className="text-xs uppercase tracking-widest text-text-tertiary mb-6 font-medium">
                        Catálogo Principal
                    </h2>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        {categories.map((c) => (
                            <CategoryCard key={c._id} category={c} />
                        ))}
                    </div>
                </section>

                {/* Sitemap */}
                <section className="mt-16 pt-8 border-t border-border-primary">
                    <h2 className="text-xs uppercase tracking-widest text-text-tertiary mb-6 font-medium">
                        Índice Alfabético
                    </h2>

                    <div className="columns-2 md:columns-3 lg:columns-4 gap-8 space-y-3">
                        {[...categories]
                            .sort((a, b) => a.nombre.localeCompare(b.nombre))
                            .map((c) => (
                                <Link
                                    key={c._id}
                                    href={routes.catalog({ category: c.slug })}
                                    className="block text-sm text-text-tertiary hover:text-brand-accent transition-colors"
                                >
                                    {c.nombre}
                                </Link>
                            ))}
                    </div>
                </section>
        </PageContainer>
    );
}
