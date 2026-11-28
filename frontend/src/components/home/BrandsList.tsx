// File: frontend/src/components/home/BrandsList.tsx
// "Diseñadores": rejilla de marcas activas. Con logo se muestra el logo; sin logo, el nombre.
import Image from "next/image";
import Link from "next/link";
import { getActiveBrands } from "@/features/brand/services/brands";
import { routes } from "@/lib/routes";
import SectionHeader from "./sections/SectionHeader";

const MAX_BRANDS = 12;

export default async function BrandsList() {
    const brands = await getActiveBrands();
    if (brands.length === 0) return null;

    return (
        <section className="w-full">
            <SectionHeader title="Diseñadores" subtitle="Las casas que encontrarás en nuestra tienda" viewAllHref="/marcas" viewAllLabel="Ver todos" />
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {brands.slice(0, MAX_BRANDS).map((b) => (
                    <li key={b._id}>
                        <Link
                            href={routes.catalog({ brand: b.slug })}
                            className="group flex h-24 items-center justify-center rounded-xl border border-border-primary px-4 text-center transition-colors hover:border-text-primary md:h-28"
                        >
                            {b.logo ? (
                                <span className="relative h-10 w-full">
                                    <Image src={b.logo} alt={b.nombre} fill sizes="160px" className="object-contain opacity-80 grayscale transition group-hover:opacity-100 group-hover:grayscale-0" />
                                </span>
                            ) : (
                                <span className="text-sm font-semibold uppercase tracking-[0.12em] text-text-primary">{b.nombre}</span>
                            )}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
