import CarruselPrincipal from "@/components/home/CarruselPrincipal";
import FeaturesList from "@/components/home/FeaturesList";
import CategoriasDestacadasWrapper from "@/components/home/CategoriasDestacadasWrapper";
import HomepageSections from "@/components/home/sections/HomepageSections";
import HomepageSectionsWrapper from "@/components/home/sections/HomepageSectionsWrapper";
import BrandsList from "@/components/home/BrandsList";
import RecentlyViewedSection from "@/features/recently-viewed/components/RecentlyViewedSection";
import ScrollReveal from "@/components/shared/ScrollReveal";

// Título, descripción y SEO de la portada: los del layout raíz (configuración de la tienda).

/**
 * Bloque de contenido de la portada.
 * - Espaciado vertical único (py-8 / md:py-12) y ancho máximo común.
 * - `empty:hidden`: si el componente no devuelve nada (sin datos), el bloque desaparece
 *   y no deja huecos.
 */
function HomeBlock({
  label,
  delay = 0,
  children,
}: {
  label: string;
  delay?: number;
  children: React.ReactNode;
}) {
  return (
    <ScrollReveal delay={delay} className="w-full">
      <section aria-label={label} className="mx-auto w-full max-w-[1600px] px-4 py-10 empty:hidden md:px-8 md:py-14">
        {children}
      </section>
    </ScrollReveal>
  );
}

export default function HomePage() {
  return (
    <main className="flex flex-col overflow-x-hidden pb-8 md:pb-12">
      {/* Banner principal a sangre (sin márgenes) */}
      <ScrollReveal className="w-full">
        <section aria-label="Banners promocionales" className="w-full empty:hidden">
          <CarruselPrincipal />
        </section>
      </ScrollReveal>

      {/* Beneficios y garantías */}
      <ScrollReveal className="w-full">
        <section aria-label="Beneficios y garantías" className="mx-auto w-full max-w-[1600px] px-4 pt-8 md:px-8 md:pt-10">
          <FeaturesList />
        </section>
      </ScrollReveal>

      {/* Orden: bloques editoriales → productos → categorías → diseñadores → historial */}
      <HomeBlock label="Secciones editoriales" delay={0.1}>
        <HomepageSectionsWrapper />
      </HomeBlock>

      <HomeBlock label="Colecciones de productos" delay={0.15}>
        <HomepageSections />
      </HomeBlock>

      <HomeBlock label="Categorías principales" delay={0.15}>
        <CategoriasDestacadasWrapper />
      </HomeBlock>

      <HomeBlock label="Diseñadores" delay={0.2}>
        <BrandsList />
      </HomeBlock>

      <HomeBlock label="Historial de productos vistos" delay={0.2}>
        <RecentlyViewedSection />
      </HomeBlock>
    </main>
  );
}
