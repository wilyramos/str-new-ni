// frontend/components/navigation/ButtonSearchMobile.tsx
// Lupa que despliega el buscador bajo la barra. Se usa en todos los tamaños de pantalla.
"use client";

import { Search, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import ButtonSearchFormStore from "./ButtonSearchFormStore";

export default function ButtonSearchMobile() {
  const [openSearch, setOpenSearch] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenSearch(false);
      }
    };

    if (openSearch) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openSearch]);

  return (
    <>
      <button
        onClick={() => setOpenSearch(!openSearch)}
        className="flex size-9 items-center justify-center rounded-full text-text-primary transition-colors duration-fast hover:bg-surface-secondary"
        aria-label="Buscar productos"
      >
        {openSearch ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
      </button>

      {openSearch && (
        <div
          ref={containerRef}
          className="absolute inset-x-0 top-full z-dropdown border-b border-border-primary bg-surface-primary px-4 py-4 md:px-8"
        >
          <div className="mx-auto max-w-3xl">
            <ButtonSearchFormStore
              isMobile={true}
              onSearchComplete={() => setOpenSearch(false)}
            />
          </div>
        </div>
      )}

      {openSearch && (
        <div
          className="fixed inset-x-0 bottom-0 top-14 z-modal bg-surface-inverse/40 backdrop-blur-xs md:top-24"
          onClick={() => setOpenSearch(false)}
        />
      )}
    </>
  );
}