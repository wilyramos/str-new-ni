// File: frontend/components/shared/Logo.tsx
"use client";

import { useStoreSettings } from "@/features/store-settings/components/StoreSettingsProvider";

type LogoProps = {
    color?: "black" | "white";
    size?: number;
};

/**
 * Logo de la tienda según la configuración del panel:
 * imagen subida (versión clara u oscura) o, si no hay, isotipo + nombre de la tienda.
 */
export default function Logo({ color = "black", size = 24 }: LogoProps) {
    const { identity } = useStoreSettings();
    const isWhite = color === "white";
    const imageUrl = isWhite ? identity.logoDarkUrl || identity.logoUrl : identity.logoUrl;

    if (imageUrl) {
        return (
            // eslint-disable-next-line @next/next/no-img-element -- URL externa configurable (sin dominio fijo para next/image)
            <img
                src={imageUrl}
                alt={identity.storeName}
                style={{ height: `${Math.round(size * 1.25)}px` }}
                className="inline-block w-auto max-w-[180px] shrink-0 select-none object-contain"
            />
        );
    }

    return (
        <div className="inline-flex items-center gap-2 shrink-0 select-none">
            <svg
                width={size}
                height={size}
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <rect
                    width="32"
                    height="32"
                    rx="8"
                    className={isWhite ? "fill-white" : "fill-brand-primary"}
                />
                <path
                    d="M10 10.5H22M10 16H19M10 21.5H22"
                    stroke={isWhite ? "#171717" : "#FFFFFF"}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                />
            </svg>
            <span
                style={{ fontSize: `${Math.round(size * 0.85)}px` }}
                className={`font-bold tracking-tight leading-none ${
                    isWhite ? "text-white" : "text-text-primary"
                }`}
            >
                {identity.storeName}
            </span>
        </div>
    );
}
