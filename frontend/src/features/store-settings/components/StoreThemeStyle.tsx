// File: frontend/src/features/store-settings/components/StoreThemeStyle.tsx
// Inyecta los colores configurados como variables CSS (sobrescriben :root de globals.css).

import { StoreSettings } from "@/features/store-settings/schemas/store-settings.schema";
import { themeCss } from "@/features/store-settings/utils/store-settings.utils";

export default function StoreThemeStyle({ theme }: { theme: StoreSettings["theme"] }) {
    const css = themeCss(theme);
    if (!css) return null;
    // themeCss solo emite colores hex validados: no hay contenido arbitrario.
    return <style id="store-theme" dangerouslySetInnerHTML={{ __html: css }} />;
}
