"use client";

import { ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export default function NavBarClient({ children, hasTopBar = false }: { children: ReactNode; hasTopBar?: boolean }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY <= 30) {
        setIsScrolled(false);
        setIsVisible(true);
      } else {
        setIsScrolled(true);
        if (currentScrollY > lastScrollY && currentScrollY > 140) {
          setIsVisible(false);
        } else {
          setIsVisible(true);
        }
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <>
      <header
        id="smart-navbar"
        data-scrolled={isScrolled}
        className={cn(
          "group fixed inset-x-0 top-0 z-[1000] w-full transition-all duration-normal ease-in-out",
          isVisible ? "translate-y-0" : "-translate-y-full",
          isScrolled
            ? "border-b border-border-primary/60 bg-surface-primary/85 backdrop-blur-xl"
            : "border-b border-transparent bg-surface-primary"
        )}
      >
        {children}
      </header>

      {/* Espaciador: 56px en móvil; desde md, barra de 64px más el aviso de 32px si existe */}
      <div className={cn("h-14 w-full shrink-0", hasTopBar ? "md:h-24" : "md:h-16")} aria-hidden="true" />
    </>
  );
}