// File: frontend/components/home/sections/SectionHeader.tsx
// Encabezado de bloque de la portada: título sobrio y enlace subrayado a la derecha.

import React from "react";
import Link from "next/link";

interface SectionHeaderProps {
  title: React.ReactNode;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
}

export default function SectionHeader({
  title,
  subtitle,
  viewAllHref,
  viewAllLabel = "Comprar todo",
}: SectionHeaderProps) {
  return (
    <div className="mb-6 flex w-full select-none items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">{title}</h2>
        {subtitle && <p className="text-sm text-text-secondary">{subtitle}</p>}
      </div>

      {viewAllHref && (
        <Link
          href={viewAllHref}
          className="mb-0.5 shrink-0 text-sm font-medium text-text-primary underline underline-offset-4 transition-opacity hover:opacity-70 focus-visible:outline-none"
        >
          {viewAllLabel}
        </Link>
      )}
    </div>
  );
}
