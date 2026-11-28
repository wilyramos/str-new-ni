// File: frontend/src/app/(store)/auth/layout.tsx
// Pantallas de acceso a dos columnas: imagen editorial (escritorio) y formulario.
// La imagen es la del primer banner activo o, si no hay, la imagen para compartir de la configuración.

import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/auth/dal";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import { SliderService } from "@/features/slider/services/slider-service";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
    const session = await getSession();
    if (session) redirect(session.user.rol === "administrador" ? "/admin" : "/profile");

    const [settings, banners] = await Promise.all([getStoreSettings(), SliderService.getActive().catch(() => [])]);
    const image = banners.find((b) => b.media?.imageUrl)?.media?.imageUrl || settings.seo.ogImageUrl || null;
    const { storeName, slogan } = settings.identity;

    return (
        <div className="mx-auto grid w-full max-w-[1600px] lg:min-h-[calc(100vh-96px)] lg:grid-cols-2">
            {/* Panel editorial */}
            <aside className="relative my-6 hidden overflow-hidden rounded-2xl bg-brand-primary lg:block">
                {image && <Image src={image} alt="" fill priority sizes="50vw" className="object-cover" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-12 text-white">
                    <p className="text-3xl font-semibold tracking-tight">{storeName}</p>
                    {slogan && <p className="mt-2 max-w-sm text-base text-white/85">{slogan}</p>}
                </div>
            </aside>

            {/* Formulario */}
            <main className="flex items-start justify-center px-5 py-10 sm:py-14 lg:items-center lg:px-16">
                <div className="w-full max-w-[420px] space-y-8">{children}</div>
            </main>
        </div>
    );
}
