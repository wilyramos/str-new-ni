// File: frontend/app/proximamente/page.tsx
import Link from "next/link";
import Logo from "@/components/shared/Logo";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import { socialLinks, whatsappLink } from "@/features/store-settings/utils/store-settings.utils";
import SocialIcon from "@/features/store-settings/components/SocialIcon";

export default async function ProximamentePage() {
  const settings = await getStoreSettings();
  const supportHref = whatsappLink(settings);
  const social = socialLinks(settings);
  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-between bg-surface-inverse px-6 py-10 text-text-inverse selection:bg-brand-accent selection:text-text-inverse md:px-12 md:py-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04)_0,transparent_70%)] pointer-events-none" />

      {/* Header / Logo */}
      <header className="z-10 flex w-full max-w-4xl items-center justify-between gap-4">
        <div className="max-w-[140px] sm:max-w-[180px]">
          <Logo color="white" size={28} />
        </div>
        {supportHref && (
          <a
            href={supportHref}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-xs font-medium text-text-secondary transition-colors duration-fast hover:text-text-inverse"
          >
            Soporte Directo
          </a>
        )}
      </header>

      {/* Main Content */}
      <section className="z-10 my-auto flex max-w-xl flex-col items-center text-center">


        <h1 className="text-4xl font-bold tracking-tight text-text-inverse sm:text-6xl md:text-7xl">
          {settings.content.comingSoon.title || "Muy pronto."}
        </h1>

        <p className="mt-6 text-sm leading-relaxed text-text-tertiary sm:text-base md:text-lg">
          {settings.content.comingSoon.message}
        </p>

        {/* Social Links */}
        {social.length > 0 && (
          <div className="mt-10 flex items-center justify-center gap-3.5">
            {social.map(({ network, label, href }) => (
              <Link
                key={network}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex size-12 items-center justify-center rounded-radius-lg border border-border-primary/20 bg-surface-primary/5 text-text-inverse transition-all duration-fast hover:border-border-strong hover:bg-surface-primary/15"
              >
                <SocialIcon network={network} size={18} />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Footer minimalista */}
      <footer className="z-10 text-center">
        <p className="text-[11px] text-text-tertiary tracking-wide">
          © {new Date().getFullYear()} {settings.identity.legalName || settings.identity.storeName}. Todos los derechos reservados.
        </p>
      </footer>
    </main>
  );
}