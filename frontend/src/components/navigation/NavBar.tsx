// File: components/navigation/NavBar.tsx
// Barra de navegación en una sola fila.
//  · Escritorio (lg+): logo | departamentos | buscar, cuenta, favoritos, carrito.
//  · Móvil/tablet:     menú + buscar | logo centrado | favoritos, carrito.
import Link from "next/link";
import { User } from "lucide-react";
import Logo from "../shared/Logo";
import ButtonShowCart from "./ButtonShowCart";
import ButtonShowFavorites from "./ButtonShowFavorites";
import ServerCategorias from "./ServerCategorias";
import NavBarClient from "./NavBarClient";
import ServerSheetMobile from "./ServerSheetMobile";
import ButtonSearchMobile from "./ButtonSearchMobile";
import TopBarAd from "@/components/home/TopBarAd";
import { getTopBarAds } from "@/components/home/TopBarAdServer";
import { getTokenOptional } from "@/auth/dal";

export default async function NavBar() {
  const [token, topBarAds] = await Promise.all([getTokenOptional(), getTopBarAds()]);
  const isLoggedIn = Boolean(token);
  const hasTopBar = topBarAds.length > 0;

  return (
    <NavBarClient hasTopBar={hasTopBar}>
      {/* Aviso superior: solo si hay avisos activos (si no, no ocupa espacio). Se oculta al hacer scroll. */}
      {hasTopBar && (
        <div className="hidden h-8 overflow-hidden opacity-100 transition-all duration-normal ease-in-out group-data-[scrolled=true]:h-0 group-data-[scrolled=true]:opacity-0 md:block">
          <TopBarAd ads={topBarAds} />
        </div>
      )}

      {/* Fila única. El contenedor exterior es el ancla del mega-menú y del buscador (a todo el ancho). */}
      <div className="relative z-20 w-full">
        <div className="mx-auto flex h-14 w-full max-w-[1600px] items-center gap-3 px-3 sm:px-4 md:h-16 md:px-8">
          {/* Izquierda en móvil/tablet: menú y búsqueda */}
          <div className="flex flex-1 items-center gap-0.5 lg:hidden">
            <ServerSheetMobile />
            <ButtonSearchMobile />
          </div>

          {/* Logo: centrado en móvil, a la izquierda en escritorio */}
          <Link
            href="/"
            prefetch={false}
            className="flex shrink-0 items-center outline-none transition-opacity duration-fast hover:opacity-80"
            aria-label="Ir al inicio"
          >
            <Logo color="black" />
          </Link>

          {/* Departamentos (escritorio) */}
          <div className="hidden min-w-0 flex-1 justify-center lg:flex">
            <ServerCategorias />
          </div>

          {/* Acciones */}
          <div className="flex flex-1 items-center justify-end gap-0.5 sm:gap-1 lg:flex-none">
            <div className="hidden lg:block">
              <ButtonSearchMobile />
            </div>
            <Link
              href={isLoggedIn ? "/profile" : "/auth/login"}
              prefetch={false}
              className="hidden size-9 items-center justify-center text-text-primary transition-opacity duration-fast hover:opacity-70 sm:flex"
              aria-label={isLoggedIn ? "Mi cuenta" : "Iniciar sesión"}
            >
              <User className="size-5" strokeWidth={1.6} />
            </Link>
            <ButtonShowFavorites />
            <ButtonShowCart />
          </div>
        </div>
      </div>
    </NavBarClient>
  );
}
