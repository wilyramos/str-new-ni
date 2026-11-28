"use client";
// File: frontend/src/components/banner/BannerSlide.tsx
// Banner del slider: solo imagen (o vídeo). El texto y el botón vienen en la propia imagen; todo el
// banner es un enlace a su destino.

import Link from "next/link";
import Image from "next/image";
import type { SliderBanner } from "@/features/slider/schemas/slider.schema";

export default function BannerSlide({ banner }: { banner: SliderBanner }) {
    const { media, title, destUrl, openInNewTab } = banner;
    const label = title || "Ver promoción";

    const visual = media?.videoUrl ? (
        <video
            src={media.videoUrl}
            poster={media.imageUrl}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 size-full object-cover"
        />
    ) : (
        <>
            {media?.imageUrl && (
                <Image
                    src={media.imageUrl}
                    alt={label}
                    fill
                    priority
                    sizes="100vw"
                    unoptimized
                    className={media.mobileImageUrl ? "object-cover max-md:hidden" : "object-cover"}
                />
            )}
            {media?.mobileImageUrl && (
                <Image src={media.mobileImageUrl} alt={label} fill priority sizes="100vw" unoptimized className="object-cover md:hidden" />
            )}
        </>
    );

    const content = <div className="relative size-full overflow-hidden bg-surface-secondary">{visual}</div>;

    if (!destUrl) return content;

    return (
        <Link
            href={destUrl}
            target={openInNewTab ? "_blank" : undefined}
            rel={openInNewTab ? "noopener noreferrer" : undefined}
            aria-label={label}
            className="block size-full"
        >
            {content}
        </Link>
    );
}
