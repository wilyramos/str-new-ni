"use client";

import Carousel, { ButtonGroupProps } from "react-multi-carousel";
import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { TBrand } from "@/features/brand/schemas/brands";
import HeaderConTituloConControles from "../shared/HeaderConTituloConControles";
import { routes } from "@/lib/routes";

const AbsoluteHeaderWrapper = (p: ButtonGroupProps) => (
    <div className="absolute inset-x-0 top-0 z-20 px-4">
        <HeaderConTituloConControles
            {...p}
            title="Marcas oficiales"
            viewAllHref="/catalogo"
        />
    </div>
);

export default function BrandsCarousel({ brands }: { brands: TBrand[] }) {

    const responsive = {
        desktop: { breakpoint: { max: 3000, min: 1280 }, items: 6, partialVisibilityGutter: 40 },
        laptop: { breakpoint: { max: 1280, min: 1024 }, items: 5, partialVisibilityGutter: 30 },
        tablet: { breakpoint: { max: 1024, min: 640 }, items: 5, partialVisibilityGutter: 30 },
        mobile: { breakpoint: { max: 640, min: 0 }, items: 4, partialVisibilityGutter: 20 }
    };


    return (
        <section className="relative max-w-7xl mx-auto px-4 py-10">
            <Carousel
                responsive={responsive}
                infinite
                autoPlay
                autoPlaySpeed={4800}
                arrows={false}
                renderButtonGroupOutside
                customButtonGroup={<AbsoluteHeaderWrapper />}
                itemClass="px-2 md:px-3"
            >
                {brands.map(b => (
                    <Link
                        key={b._id}
                        href={routes.catalog({ brand: b.slug })}
                        className="group relative flex items-center justify-center aspect-square bg-[var(--color-bg-primary)] transition-all duration-300 "
                    >
                        {/* Contenedor del Logo */}
                        <div className="relative w-full h-full p-6 md:p-8 flex items-center justify-center">
                            {b.logo ? (
                                <Image
                                    src={b.logo}
                                    alt={b.nombre}
                                    fill
                                    className="object-contain p-4 filter grayscale opacity-60 "
                                    unoptimized
                                />
                            ) : (
                                <div className="flex flex-col items-center gap-1 text-[var(--color-text-tertiary)] opacity-30">
                                    <ImageOff size={20} />
                                    <span className="text-[9px] font-bold uppercase">{b.nombre}</span>
                                </div>
                            )}
                        </div>


                    </Link>
                ))}
            </Carousel>
        </section>
    );
}