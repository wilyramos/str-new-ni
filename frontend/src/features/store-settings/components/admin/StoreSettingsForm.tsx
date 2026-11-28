"use client";
// File: frontend/src/features/store-settings/components/admin/StoreSettingsForm.tsx
// Panel de configuración global de la tienda, por pestañas. Guarda todo el formulario de una vez.

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Save, RotateCcw, Store, Phone, Share2, Palette, Search, ToggleRight, ExternalLink } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { AdminField } from "@/components/admin/ui/form/AdminField";
import { AdminInput } from "@/components/admin/ui/form/AdminInput";
import { AdminTextarea } from "@/components/admin/ui/form/AdminTextarea";
import { AdminNotice } from "@/components/admin/ui/form/AdminNotice";
import MediaLibraryDialog from "@/components/admin/media/MediaLibraryDialog";
import {
    STORE_SETTINGS_FALLBACK,
    StoreSettings,
    THEME_FIELDS,
    THEME_GROUPS,
    UpdateStoreSettingsDTO,
} from "@/features/store-settings/schemas/store-settings.schema";
import { updateStoreSettingsAction } from "@/features/store-settings/actions/store-settings.actions";
import { whatsappLink } from "@/features/store-settings/utils/store-settings.utils";

type Section = Exclude<keyof StoreSettings, "updatedAt">;

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function toPayload(s: StoreSettings): UpdateStoreSettingsDTO {
    const { identity, contact, social, theme, seo, features } = s;
    return { identity, contact, social, theme, seo, features };
}

// ── Piezas de UI ──────────────────────────────────────────────────────────

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
    return (
        <section className="space-y-4 rounded-xl border border-border-primary bg-surface-primary p-5">
            <div className="border-b border-border-primary pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-tertiary">{title}</h3>
                {description && <p className="mt-1 text-[11px] text-text-tertiary">{description}</p>}
            </div>
            {children}
        </section>
    );
}

function ImagePicker({
    label,
    description,
    value,
    onChange,
    dark,
}: {
    label: string;
    description?: string;
    value: string;
    onChange: (url: string) => void;
    dark?: boolean;
}) {
    const [pool, setPool] = useState<string[]>([]);
    return (
        <AdminField label={label} description={description}>
            <div className="flex flex-wrap items-center gap-3">
                <div
                    className={`flex h-16 w-40 items-center justify-center overflow-hidden rounded-md border border-border-primary ${
                        dark ? "bg-text-tertiary" : "bg-surface-secondary/40"
                    }`}
                >
                    {value ? (
                        // eslint-disable-next-line @next/next/no-img-element -- vista previa de URL arbitraria
                        <img src={value} alt={label} className="max-h-full max-w-full object-contain" />
                    ) : (
                        <span className="text-[11px] text-text-tertiary">Sin imagen</span>
                    )}
                </div>
                <div className="flex flex-col gap-1.5">
                    <MediaLibraryDialog
                        selectedImages={value ? [value] : []}
                        globalImagesPool={pool}
                        allowMultiple={false}
                        triggerLabel={value ? "Cambiar" : "Seleccionar"}
                        triggerVariant="outline"
                        size="sm"
                        onConfirmSelection={(urls) => onChange(urls[0] ?? "")}
                        onUploadSuccess={(imgs) => setPool((prev) => [...prev, ...imgs])}
                    />
                    {value && (
                        <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
                            Quitar
                        </Button>
                    )}
                </div>
            </div>
        </AdminField>
    );
}

function ColorField({
    label,
    description,
    value,
    defaultValue,
    onChange,
}: {
    label: string;
    description: string;
    value: string;
    defaultValue: string;
    onChange: (v: string) => void;
}) {
    const valid = HEX_COLOR.test(value);
    return (
        <AdminField label={label} description={description} error={valid ? undefined : "Usa formato #RRGGBB"}>
            <div className="flex items-center gap-2">
                <input
                    type="color"
                    aria-label={label}
                    value={valid && value.length === 7 ? value : defaultValue}
                    onChange={(e) => onChange(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded-md border border-border-strong/50 bg-surface-primary p-1"
                />
                <AdminInput
                    value={value}
                    onChange={(e) => onChange(e.target.value.trim())}
                    hasError={!valid}
                    className="w-32 font-mono uppercase"
                    maxLength={7}
                />
                {value.toLowerCase() !== defaultValue.toLowerCase() && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => onChange(defaultValue)} title="Restablecer">
                        <RotateCcw className="size-3.5" />
                    </Button>
                )}
            </div>
        </AdminField>
    );
}

function ToggleRow({
    label,
    description,
    checked,
    onChange,
}: {
    label: string;
    description: string;
    checked: boolean;
    onChange: (v: boolean) => void;
}) {
    return (
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border-primary px-4 py-3">
            <div>
                <p className="text-sm font-semibold text-text-primary">{label}</p>
                <p className="text-[11px] text-text-tertiary">{description}</p>
            </div>
            <Switch checked={checked} onCheckedChange={onChange} />
        </label>
    );
}

// ── Formulario ────────────────────────────────────────────────────────────

export default function StoreSettingsForm({ initialSettings, initialTab = "identity" }: { initialSettings: StoreSettings; initialTab?: string }) {
    const [settings, setSettings] = useState<StoreSettings>(initialSettings);
    const [saved, setSaved] = useState<StoreSettings>(initialSettings);
    const [keywordsText, setKeywordsText] = useState(initialSettings.seo.keywords.join(", "));
    const [isPending, startTransition] = useTransition();

    const isDirty = JSON.stringify(toPayload(settings)) !== JSON.stringify(toPayload(saved));
    const themeValid = THEME_FIELDS.every(({ key }) => HEX_COLOR.test(settings.theme[key]));

    /** Actualiza un campo de una sección: set("contact", { email }). */
    function set<S extends Section>(section: S, patch: Partial<StoreSettings[S]>) {
        setSettings((prev) => ({ ...prev, [section]: { ...prev[section], ...patch } }));
    }

    function setAddress(patch: Partial<StoreSettings["contact"]["address"]>) {
        setSettings((prev) => ({ ...prev, contact: { ...prev.contact, address: { ...prev.contact.address, ...patch } } }));
    }

    function handleKeywords(text: string) {
        setKeywordsText(text);
        set("seo", { keywords: text.split(",").map((k) => k.trim()).filter(Boolean) });
    }

    function handleSave() {
        if (!settings.identity.storeName.trim()) {
            toast.error("El nombre de la tienda es obligatorio.");
            return;
        }
        if (!themeValid) {
            toast.error("Revisa los colores: deben tener formato #RRGGBB.");
            return;
        }
        startTransition(async () => {
            const result = await updateStoreSettingsAction(toPayload(settings));
            if (!result.ok) {
                toast.error(result.error);
                return;
            }
            setSettings(result.data);
            setSaved(result.data);
            setKeywordsText(result.data.seo.keywords.join(", "));
            toast.success("Configuración guardada. La tienda ya muestra los cambios.");
        });
    }

    function handleDiscard() {
        setSettings(saved);
        setKeywordsText(saved.seo.keywords.join(", "));
    }

    const { identity, contact, social, theme, seo, features } = settings;
    const waPreview = whatsappLink(settings);

    return (
        <div className="space-y-5 text-text-primary">
            {/* Barra de acciones */}
            <div className="sticky top-0 z-10 flex flex-col items-start justify-between gap-3 rounded-xl border border-border-primary bg-surface-primary/95 p-4 backdrop-blur sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-semibold">{isDirty ? "Tienes cambios sin guardar" : "Todo guardado"}</p>
                    <p className="text-[11px] text-text-tertiary">
                        {saved.updatedAt
                            ? `Última actualización: ${new Date(saved.updatedAt).toLocaleString("es-PE")}`
                            : "Usando la configuración por defecto."}
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button type="button" variant="outline" size="sm" disabled={!isDirty || isPending} onClick={handleDiscard}>
                        Descartar
                    </Button>
                    <Button type="button" size="sm" disabled={!isDirty || isPending} onClick={handleSave}>
                        <Save className="size-4" />
                        {isPending ? "Guardando..." : "Guardar cambios"}
                    </Button>
                </div>
            </div>

            <Tabs defaultValue={initialTab} className="space-y-4">
                <TabsList className="flex h-auto flex-wrap justify-start gap-1">
                    <TabsTrigger value="identity"><Store className="size-3.5" /> Identidad</TabsTrigger>
                    <TabsTrigger value="contact"><Phone className="size-3.5" /> Contacto</TabsTrigger>
                    <TabsTrigger value="social"><Share2 className="size-3.5" /> Redes</TabsTrigger>
                    <TabsTrigger value="theme"><Palette className="size-3.5" /> Apariencia</TabsTrigger>
                    <TabsTrigger value="seo"><Search className="size-3.5" /> SEO</TabsTrigger>
                    <TabsTrigger value="features"><ToggleRight className="size-3.5" /> Funciones</TabsTrigger>
                </TabsList>

                {/* ── Identidad ── */}
                <TabsContent value="identity" className="space-y-5">
                    <Card title="Marca" description="Nombre y textos con los que se presenta la tienda.">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <AdminField label="Nombre de la tienda" required description="Logo por defecto, títulos de página y pie.">
                                <AdminInput value={identity.storeName} maxLength={80} onChange={(e) => set("identity", { storeName: e.target.value })} />
                            </AdminField>
                            <AdminField label="Eslogan" description="Se usa en el título de la portada.">
                                <AdminInput value={identity.slogan} maxLength={150} onChange={(e) => set("identity", { slogan: e.target.value })} />
                            </AdminField>
                        </div>
                        <AdminField label="Descripción corta" description="Aparece en el pie de página y como descripción SEO por defecto.">
                            <AdminTextarea value={identity.description} maxLength={500} onChange={(e) => set("identity", { description: e.target.value })} />
                        </AdminField>
                    </Card>

                    <Card title="Logos e iconos" description="Si no subes logo, se muestra el isotipo con el nombre de la tienda.">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <ImagePicker label="Logo (fondo claro)" value={identity.logoUrl} onChange={(logoUrl) => set("identity", { logoUrl })} description="Cabecera, pie y panel. PNG/SVG con fondo transparente." />
                            <ImagePicker label="Logo (fondo oscuro)" dark value={identity.logoDarkUrl} onChange={(logoDarkUrl) => set("identity", { logoDarkUrl })} description="Opcional. Si falta se usa el logo claro." />
                            <ImagePicker label="Favicon" value={identity.faviconUrl} onChange={(faviconUrl) => set("identity", { faviconUrl })} description="Icono de la pestaña del navegador. Cuadrado, 512×512 recomendado." />
                        </div>
                    </Card>

                    <Card title="Datos legales" description="Se muestran en términos y condiciones, políticas y pie de página.">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <AdminField label="Razón social">
                                <AdminInput value={identity.legalName} maxLength={150} placeholder="Mi Empresa E.I.R.L." onChange={(e) => set("identity", { legalName: e.target.value })} />
                            </AdminField>
                            <AdminField label="RUC">
                                <AdminInput value={identity.taxId} maxLength={20} inputMode="numeric" onChange={(e) => set("identity", { taxId: e.target.value })} />
                            </AdminField>
                        </div>
                        <AdminField label="URL pública del sitio" description="Para enlaces canónicos y datos estructurados. Ej: https://mitienda.pe">
                            <AdminInput value={identity.siteUrl} type="url" placeholder="https://" onChange={(e) => set("identity", { siteUrl: e.target.value.trim() })} />
                        </AdminField>
                    </Card>
                </TabsContent>

                {/* ── Contacto ── */}
                <TabsContent value="contact" className="space-y-5">
                    <Card title="Canales de atención">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <AdminField label="Correo de contacto">
                                <AdminInput type="email" value={contact.email} onChange={(e) => set("contact", { email: e.target.value.trim() })} placeholder="hola@mitienda.pe" />
                            </AdminField>
                            <AdminField label="Correo de soporte" description="Garantías, devoluciones y privacidad. Si falta se usa el de contacto.">
                                <AdminInput type="email" value={contact.supportEmail} onChange={(e) => set("contact", { supportEmail: e.target.value.trim() })} placeholder="soporte@mitienda.pe" />
                            </AdminField>
                            <AdminField label="Teléfono visible" description="Tal como quieres que se muestre.">
                                <AdminInput value={contact.phone} maxLength={30} onChange={(e) => set("contact", { phone: e.target.value })} placeholder="+51 987 654 321" />
                            </AdminField>
                            <AdminField label="Horario de atención">
                                <AdminInput value={contact.businessHours} maxLength={200} onChange={(e) => set("contact", { businessHours: e.target.value })} />
                            </AdminField>
                        </div>
                    </Card>

                    <Card title="WhatsApp" description="Botón flotante, ficha de producto y página de contacto.">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <AdminField label="Número de WhatsApp" description="Con código de país, sin espacios ni +. Ej: 51987654321">
                                <AdminInput value={contact.whatsappNumber} inputMode="numeric" maxLength={20} onChange={(e) => set("contact", { whatsappNumber: e.target.value.replace(/[^\d]/g, "") })} placeholder="51987654321" />
                            </AdminField>
                            <AdminField label="Mensaje inicial">
                                <AdminInput value={contact.whatsappMessage} maxLength={300} onChange={(e) => set("contact", { whatsappMessage: e.target.value })} />
                            </AdminField>
                        </div>
                        {waPreview ? (
                            <a href={waPreview} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-accent hover:underline">
                                Probar enlace <ExternalLink className="size-3" />
                            </a>
                        ) : (
                            <AdminNotice tone="info">Sin número, el botón de WhatsApp no se muestra.</AdminNotice>
                        )}
                    </Card>

                    <Card title="Dirección" description="Pie de página, contacto y documentos legales.">
                        <AdminField label="Dirección">
                            <AdminInput value={contact.address.street} maxLength={200} onChange={(e) => setAddress({ street: e.target.value })} placeholder="Jr. Ejemplo 123" />
                        </AdminField>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <AdminField label="Ciudad / distrito">
                                <AdminInput value={contact.address.city} maxLength={100} onChange={(e) => setAddress({ city: e.target.value })} />
                            </AdminField>
                            <AdminField label="Región / departamento">
                                <AdminInput value={contact.address.region} maxLength={100} onChange={(e) => setAddress({ region: e.target.value })} />
                            </AdminField>
                            <AdminField label="País">
                                <AdminInput value={contact.address.country} maxLength={100} onChange={(e) => setAddress({ country: e.target.value })} />
                            </AdminField>
                        </div>
                        <AdminField label="Enlace de Google Maps" description="Opcional. La dirección en la página de contacto enlazará aquí.">
                            <AdminInput type="url" value={contact.address.mapsUrl} placeholder="https://maps.google.com/..." onChange={(e) => setAddress({ mapsUrl: e.target.value.trim() })} />
                        </AdminField>
                    </Card>
                </TabsContent>

                {/* ── Redes ── */}
                <TabsContent value="social">
                    <Card title="Redes sociales" description="URL completa del perfil. Las vacías no se muestran.">
                        <div className="grid gap-4 sm:grid-cols-2">
                            {(
                                [
                                    ["facebook", "Facebook", "https://facebook.com/mitienda"],
                                    ["instagram", "Instagram", "https://instagram.com/mitienda"],
                                    ["tiktok", "TikTok", "https://tiktok.com/@mitienda"],
                                    ["youtube", "YouTube", "https://youtube.com/@mitienda"],
                                    ["x", "X (Twitter)", "https://x.com/mitienda"],
                                ] as const
                            ).map(([key, label, placeholder]) => (
                                <AdminField key={key} label={label}>
                                    <AdminInput type="url" value={social[key]} placeholder={placeholder} onChange={(e) => set("social", { [key]: e.target.value.trim() })} />
                                </AdminField>
                            ))}
                        </div>
                    </Card>
                </TabsContent>

                {/* ── Apariencia ── */}
                <TabsContent value="theme" className="space-y-5">
                    {THEME_GROUPS.map((group) => (
                        <Card key={group} title={group} description={group === "Marca" ? "Se aplican en toda la tienda al guardar." : undefined}>
                            <div className="grid gap-5 sm:grid-cols-2">
                                {THEME_FIELDS.filter((f) => f.group === group).map(({ key, label, description }) => (
                                    <ColorField
                                        key={key}
                                        label={label}
                                        description={description}
                                        value={theme[key]}
                                        defaultValue={STORE_SETTINGS_FALLBACK.theme[key]}
                                        onChange={(v) => set("theme", { [key]: v })}
                                    />
                                ))}
                            </div>
                        </Card>
                    ))}

                    <Card title="Vista previa">
                        <div className="flex flex-wrap items-center gap-4 rounded-lg p-5" style={{ backgroundColor: theme.brandSecondary }}>
                            <span className="text-lg font-bold" style={{ color: theme.brandPrimary }}>{identity.storeName}</span>
                            <span className="text-sm font-medium underline" style={{ color: theme.brandAccent }}>Enlace destacado</span>
                            <button
                                type="button"
                                className="rounded-full px-5 py-2 text-sm font-semibold transition-colors"
                                style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }}
                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.buttonPrimaryHover)}
                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = theme.buttonPrimaryBg)}
                            >
                                Añadir a la bolsa
                            </button>
                        </div>
                    </Card>
                </TabsContent>

                {/* ── SEO ── */}
                <TabsContent value="seo">
                    <Card title="Posicionamiento en buscadores" description="Valores por defecto del sitio. Cada producto o colección puede tener los suyos.">
                        <AdminField label="Título de la portada" description={`Si está vacío: "${identity.storeName}${identity.slogan ? ` - ${identity.slogan}` : ""}". Máx. 70 caracteres.`}>
                            <AdminInput value={seo.metaTitle} maxLength={70} onChange={(e) => set("seo", { metaTitle: e.target.value })} />
                        </AdminField>
                        <AdminField label="Meta descripción" description={`Si está vacía se usa la descripción corta. ${seo.metaDescription.length}/200`}>
                            <AdminTextarea value={seo.metaDescription} maxLength={200} onChange={(e) => set("seo", { metaDescription: e.target.value })} />
                        </AdminField>
                        <AdminField label="Palabras clave" description="Separadas por comas.">
                            <AdminInput value={keywordsText} onChange={(e) => handleKeywords(e.target.value)} placeholder="moda, ropa, accesorios" />
                        </AdminField>
                        <ImagePicker
                            label="Imagen para compartir (Open Graph)"
                            value={seo.ogImageUrl}
                            onChange={(ogImageUrl) => set("seo", { ogImageUrl })}
                            description="Se ve al compartir el enlace en redes y WhatsApp. 1200×630 recomendado."
                        />
                    </Card>
                </TabsContent>

                {/* ── Funciones ── */}
                <TabsContent value="features">
                    <Card title="Elementos visibles en la tienda">
                        <div className="space-y-2.5">
                            <ToggleRow
                                label="Botón flotante de WhatsApp"
                                description="Requiere un número de WhatsApp configurado."
                                checked={features.showWhatsappButton}
                                onChange={(v) => set("features", { showWhatsappButton: v })}
                            />
                            <ToggleRow
                                label="Redes sociales en el pie de página"
                                description="Iconos de las redes configuradas."
                                checked={features.showSocialLinks}
                                onChange={(v) => set("features", { showSocialLinks: v })}
                            />
                            <ToggleRow
                                label="Medios de pago en el pie de página"
                                description="Logos de tarjetas y billeteras aceptadas."
                                checked={features.showPaymentMethods}
                                onChange={(v) => set("features", { showPaymentMethods: v })}
                            />
                        </div>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
