// File: frontend/app/layout.tsx

import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Analytics } from "@vercel/analytics/next";
import FavoritesSyncProvider from "@/components/provider/FavoritesSyncProvider";
import { getTokenOptional } from "@/auth/dal";
import { getStoreSettings } from "@/features/store-settings/services/store-settings.service";
import { StoreSettingsProvider } from "@/features/store-settings/components/StoreSettingsProvider";
import StoreThemeStyle from "@/features/store-settings/components/StoreThemeStyle";
import { siteUrl } from "@/features/store-settings/utils/store-settings.utils";

const inter = Inter({
    subsets: ["latin"],
    display: "swap",
});

// Nombre, descripción, imágenes e iconos salen de la configuración de la tienda (panel admin).
export async function generateMetadata(): Promise<Metadata> {
    const settings = await getStoreSettings();
    const { identity, seo } = settings;
    const name = identity.storeName;
    const tagline = identity.slogan;
    const defaultTitle = seo.metaTitle || (tagline ? `${name} - ${tagline}` : name);
    const description = seo.metaDescription || identity.description;
    const ogImage = seo.ogImageUrl || "/images/og-main.jpg";

    return {
        metadataBase: new URL(siteUrl(settings)),
        title: {
            default: defaultTitle,
            template: `%s | ${name}`,
        },
        description,
        keywords: seo.keywords.length ? seo.keywords : undefined,
        authors: [{ name, url: siteUrl(settings) }],
        creator: name,
        alternates: {
            canonical: "/",
        },
        icons: identity.faviconUrl ? { icon: identity.faviconUrl, apple: identity.faviconUrl } : undefined,
        openGraph: {
            title: defaultTitle,
            description,
            url: "/",
            siteName: name,
            locale: "es_PE",
            type: "website",
            images: [{ url: ogImage, width: 1200, height: 630, alt: defaultTitle }],
        },
        twitter: {
            card: "summary_large_image",
            title: defaultTitle,
            description,
            images: [ogImage],
        },
    };
}

// Convertimos el RootLayout en async para poder consultar la sesión
export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    // Verificamos si existe el token de sesión
    const [token, settings] = await Promise.all([getTokenOptional(), getStoreSettings()]);
    const isAuthenticated = !!token;

    return (
        <html lang="es" className="h-full scroll-smooth" suppressHydrationWarning>
            <head>
                <StoreThemeStyle theme={settings.theme} />
            </head>
            <body
                className={`${inter.className} min-h-full flex flex-col bg-surface-primary text-text-primary antialiased selection:bg-brand-primary selection:text-text-inverse`}
            >
                {/* Le pasamos el estado de autenticación al Provider */}
                <FavoritesSyncProvider isAuthenticated={isAuthenticated} />
                
                <StoreSettingsProvider settings={settings}>
                    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""}>
                        <div className="flex flex-1 flex-col">
                            {children}
                        </div>

                        <Toaster
                            position="top-center"
                            duration={4000}
                            toastOptions={{
                                classNames: {
                                    toast: "bg-surface-primary text-text-primary border border-border-primary shadow-lg rounded-radius-lg font-sans",
                                    description: "text-text-secondary text-sm",
                                    actionButton: "bg-button-primary-bg text-button-primary-text hover:bg-button-primary-hover",
                                    cancelButton: "bg-button-secondary-bg text-button-secondary-text hover:bg-button-secondary-hover",
                                    error: "text-status-error",
                                    success: "text-status-success",
                                    warning: "text-status-warning",
                                    info: "text-status-info",
                                },
                            }}
                        />
                    </GoogleOAuthProvider>
                </StoreSettingsProvider>
                <Analytics />
            </body>
        </html>
    );
}