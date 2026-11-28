"use client";
// File: frontend/src/features/store-settings/components/admin/StoreContentForm.tsx
// Editor de los textos y bloques fijos de la tienda (beneficios, FAQ, ficha de producto...).

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, ExternalLink, HelpCircle, LayoutGrid, Plus, Save, ShoppingBag, Sparkles, Trash2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { AdminField } from "@/components/admin/ui/form/AdminField";
import { AdminInput } from "@/components/admin/ui/form/AdminInput";
import { AdminTextarea } from "@/components/admin/ui/form/AdminTextarea";
import {
    CONTENT_ICONS,
    CONTENT_ICON_LABELS,
    type ContentIcon as ContentIconName,
    type StoreContent,
    type StoreSettings,
} from "@/features/store-settings/schemas/store-settings.schema";
import { updateStoreSettingsAction } from "@/features/store-settings/actions/store-settings.actions";
import ContentIcon from "@/features/store-settings/components/ContentIcon";

const MAX_FEATURES = 8;
const MAX_FAQS = 50;

function Card({ title, description, action, children }: { title: string; description?: string; action?: React.ReactNode; children: React.ReactNode }) {
    return (
        <section className="space-y-4 rounded-xl border border-border-primary bg-surface-primary p-5">
            <div className="flex items-start justify-between gap-3 border-b border-border-primary pb-3">
                <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-tertiary">{title}</h3>
                    {description && <p className="mt-1 text-[11px] text-text-tertiary">{description}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

/** Mover, subir o quitar un elemento de una lista. */
function move<T>(list: T[], from: number, to: number): T[] {
    if (to < 0 || to >= list.length) return list;
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
}

function RowControls({ index, total, onMove, onRemove }: { index: number; total: number; onMove: (to: number) => void; onRemove: () => void }) {
    return (
        <div className="flex shrink-0 gap-1">
            <Button type="button" variant="ghost" size="sm" disabled={index === 0} onClick={() => onMove(index - 1)} aria-label="Subir">
                <ArrowUp className="size-3.5" />
            </Button>
            <Button type="button" variant="ghost" size="sm" disabled={index === total - 1} onClick={() => onMove(index + 1)} aria-label="Bajar">
                <ArrowDown className="size-3.5" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={onRemove} aria-label="Quitar">
                <Trash2 className="size-3.5 text-status-error" />
            </Button>
        </div>
    );
}

export default function StoreContentForm({ initialSettings }: { initialSettings: StoreSettings }) {
    const [content, setContent] = useState<StoreContent>(initialSettings.content);
    const [showFeatures, setShowFeatures] = useState(initialSettings.features.showHomeFeatures);
    const [saved, setSaved] = useState({ content: initialSettings.content, showFeatures: initialSettings.features.showHomeFeatures });
    const [isPending, startTransition] = useTransition();

    const isDirty = JSON.stringify({ content, showFeatures }) !== JSON.stringify(saved);

    function patch<K extends keyof StoreContent>(key: K, value: StoreContent[K]) {
        setContent((prev) => ({ ...prev, [key]: value }));
    }

    function handleSave() {
        const emptyFeature = content.homeFeatures.findIndex((f) => !f.title.trim());
        if (emptyFeature >= 0) return toast.error(`El beneficio ${emptyFeature + 1} necesita un título.`);
        const emptyFaq = content.faqs.findIndex((f) => !f.question.trim() || !f.answer.trim());
        if (emptyFaq >= 0) return toast.error(`La pregunta ${emptyFaq + 1} necesita pregunta y respuesta.`);
        const badTopic = content.helpCenter.topics.findIndex((t) => !t.title.trim() || !t.href.trim());
        if (badTopic >= 0) return toast.error(`El tema ${badTopic + 1} del centro de ayuda necesita título y enlace.`);

        startTransition(async () => {
            const result = await updateStoreSettingsAction({ content, features: { showHomeFeatures: showFeatures } });
            if (!result.ok) {
                toast.error(result.error);
                return;
            }
            setContent(result.data.content);
            setShowFeatures(result.data.features.showHomeFeatures);
            setSaved({ content: result.data.content, showFeatures: result.data.features.showHomeFeatures });
            toast.success("Contenido guardado. La tienda ya muestra los cambios.");
        });
    }

    function handleDiscard() {
        setContent(saved.content);
        setShowFeatures(saved.showFeatures);
    }

    const { homeFeatures, faqs, product, helpCenter, comingSoon } = content;

    return (
        <div className="space-y-5 text-text-primary">
            <div className="sticky top-0 z-10 flex flex-col items-start justify-between gap-3 rounded-xl border border-border-primary bg-surface-primary/95 p-4 backdrop-blur sm:flex-row sm:items-center">
                <p className="text-sm font-semibold">{isDirty ? "Tienes cambios sin guardar" : "Todo guardado"}</p>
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

            <Tabs defaultValue="home" className="space-y-4">
                <TabsList className="flex h-auto flex-wrap justify-start gap-1">
                    <TabsTrigger value="home"><LayoutGrid className="size-3.5" /> Portada</TabsTrigger>
                    <TabsTrigger value="faq"><HelpCircle className="size-3.5" /> Preguntas frecuentes</TabsTrigger>
                    <TabsTrigger value="product"><ShoppingBag className="size-3.5" /> Ficha de producto</TabsTrigger>
                    <TabsTrigger value="other"><Sparkles className="size-3.5" /> Ayuda y otros</TabsTrigger>
                </TabsList>

                {/* ── Portada: beneficios ── */}
                <TabsContent value="home">
                    <Card
                        title="Beneficios de la portada"
                        description="Franja de iconos bajo el slider principal (envío, garantía, pagos...)."
                        action={
                            <label className="flex shrink-0 items-center gap-2 text-xs text-text-secondary">
                                Mostrar <Switch checked={showFeatures} onCheckedChange={setShowFeatures} />
                            </label>
                        }
                    >
                        <ul className="space-y-3">
                            {homeFeatures.map((f, i) => (
                                <li key={i} className="flex flex-col gap-3 rounded-lg border border-border-primary p-3 sm:flex-row sm:items-end">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-secondary">
                                        <ContentIcon name={f.icon} className="size-4 text-brand-accent" />
                                    </div>
                                    <AdminField label="Icono" className="sm:w-48">
                                        <select
                                            value={f.icon}
                                            onChange={(e) => patch("homeFeatures", homeFeatures.map((x, j) => (j === i ? { ...x, icon: e.target.value as ContentIconName } : x)))}
                                            className="h-9 w-full rounded-md border border-border-strong/50 bg-surface-primary px-2 text-sm"
                                        >
                                            {CONTENT_ICONS.map((icon) => (
                                                <option key={icon} value={icon}>{CONTENT_ICON_LABELS[icon]}</option>
                                            ))}
                                        </select>
                                    </AdminField>
                                    <AdminField label="Título" className="flex-1">
                                        <AdminInput value={f.title} maxLength={60} onChange={(e) => patch("homeFeatures", homeFeatures.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                                    </AdminField>
                                    <AdminField label="Subtítulo" className="flex-1">
                                        <AdminInput value={f.subtitle} maxLength={80} placeholder="Opcional" onChange={(e) => patch("homeFeatures", homeFeatures.map((x, j) => (j === i ? { ...x, subtitle: e.target.value } : x)))} />
                                    </AdminField>
                                    <RowControls
                                        index={i}
                                        total={homeFeatures.length}
                                        onMove={(to) => patch("homeFeatures", move(homeFeatures, i, to))}
                                        onRemove={() => patch("homeFeatures", homeFeatures.filter((_, j) => j !== i))}
                                    />
                                </li>
                            ))}
                        </ul>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={homeFeatures.length >= MAX_FEATURES}
                            onClick={() => patch("homeFeatures", [...homeFeatures, { title: "", subtitle: "", icon: "badge-check" }])}
                        >
                            <Plus className="size-4" /> Añadir beneficio ({homeFeatures.length}/{MAX_FEATURES})
                        </Button>
                    </Card>
                </TabsContent>

                {/* ── Preguntas frecuentes ── */}
                <TabsContent value="faq">
                    <Card
                        title="Preguntas frecuentes"
                        description="Se muestran en Centro de ayuda → Preguntas frecuentes, en este orden."
                        action={
                            <a href="/hc/preguntas-frecuentes" target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 text-xs text-brand-accent hover:underline">
                                Ver en la tienda <ExternalLink className="size-3" />
                            </a>
                        }
                    >
                        {faqs.length === 0 && <p className="text-xs text-text-tertiary">No hay preguntas. Añade la primera.</p>}
                        <ol className="space-y-3">
                            {faqs.map((f, i) => (
                                <li key={i} className="space-y-2 rounded-lg border border-border-primary p-3">
                                    <div className="flex items-end gap-2">
                                        <AdminField label={`Pregunta ${i + 1}`} className="flex-1">
                                            <AdminInput value={f.question} maxLength={200} onChange={(e) => patch("faqs", faqs.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)))} />
                                        </AdminField>
                                        <RowControls
                                            index={i}
                                            total={faqs.length}
                                            onMove={(to) => patch("faqs", move(faqs, i, to))}
                                            onRemove={() => patch("faqs", faqs.filter((_, j) => j !== i))}
                                        />
                                    </div>
                                    <AdminField label="Respuesta" description="Los saltos de línea se respetan.">
                                        <AdminTextarea value={f.answer} maxLength={2000} onChange={(e) => patch("faqs", faqs.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)))} />
                                    </AdminField>
                                </li>
                            ))}
                        </ol>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={faqs.length >= MAX_FAQS}
                            onClick={() => patch("faqs", [...faqs, { question: "", answer: "" }])}
                        >
                            <Plus className="size-4" /> Añadir pregunta
                        </Button>
                    </Card>
                </TabsContent>

                {/* ── Ficha de producto ── */}
                <TabsContent value="product">
                    <Card title="Bloque de confianza" description="Información que aparece bajo los botones de compra de cada producto.">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <AdminField label="Texto de garantía" description="Déjalo vacío para ocultar la fila de garantía.">
                                <AdminInput value={product.warrantyText} maxLength={80} placeholder="12 meses oficial" onChange={(e) => patch("product", { ...product, warrantyText: e.target.value })} />
                            </AdminField>
                            <AdminField label="Enlace de garantía" description="Página con las condiciones. Ej: /politicas-de-cambios-y-devoluciones">
                                <AdminInput value={product.warrantyLink} onChange={(e) => patch("product", { ...product, warrantyLink: e.target.value.trim() })} />
                            </AdminField>
                        </div>
                        <p className="text-[11px] text-text-tertiary">
                            Los medios de pago se muestran u ocultan en{" "}
                            <Link href="/admin/settings?tab=features" className="text-brand-accent hover:underline">Configuración → Funciones</Link>.
                            La consulta por WhatsApp aparece cuando hay un número configurado.
                        </p>
                    </Card>
                </TabsContent>

                {/* ── Ayuda y otros ── */}
                <TabsContent value="other" className="space-y-5">
                    <Card title="Centro de ayuda" description="Encabezado de la página /hc.">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <AdminField label="Título">
                                <AdminInput value={helpCenter.title} maxLength={80} onChange={(e) => patch("helpCenter", { ...helpCenter, title: e.target.value })} />
                            </AdminField>
                            <AdminField label="Subtítulo">
                                <AdminInput value={helpCenter.subtitle} maxLength={200} onChange={(e) => patch("helpCenter", { ...helpCenter, subtitle: e.target.value })} />
                            </AdminField>
                        </div>
                        <p className="text-[11px] text-text-tertiary">
                            Los textos largos (garantías, proceso de compra, privacidad, introducción de contacto y de preguntas frecuentes) se editan en{" "}
                            <Link href="/admin/pages" className="text-brand-accent hover:underline">Páginas</Link>.
                        </p>
                    </Card>

                    <Card
                        title="Temas del centro de ayuda"
                        description="Tarjetas de la página /hc y menú lateral de todas las páginas de ayuda, en este orden."
                        action={
                            <a href="/hc" target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 text-xs text-brand-accent hover:underline">
                                Ver en la tienda <ExternalLink className="size-3" />
                            </a>
                        }
                    >
                        <ul className="space-y-3">
                            {helpCenter.topics.map((t, i) => {
                                const setTopic = (next: Partial<typeof t>) =>
                                    patch("helpCenter", { ...helpCenter, topics: helpCenter.topics.map((x, j) => (j === i ? { ...x, ...next } : x)) });
                                return (
                                    <li key={i} className="space-y-3 rounded-lg border border-border-primary p-3">
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-secondary">
                                                <ContentIcon name={t.icon} className="size-4 text-brand-accent" />
                                            </div>
                                            <AdminField label="Icono" className="sm:w-48">
                                                <select
                                                    value={t.icon}
                                                    onChange={(e) => setTopic({ icon: e.target.value as ContentIconName })}
                                                    className="h-9 w-full rounded-md border border-border-strong/50 bg-surface-primary px-2 text-sm"
                                                >
                                                    {CONTENT_ICONS.map((icon) => (
                                                        <option key={icon} value={icon}>{CONTENT_ICON_LABELS[icon]}</option>
                                                    ))}
                                                </select>
                                            </AdminField>
                                            <AdminField label="Título" className="flex-1">
                                                <AdminInput value={t.title} maxLength={60} onChange={(e) => setTopic({ title: e.target.value })} />
                                            </AdminField>
                                            <RowControls
                                                index={i}
                                                total={helpCenter.topics.length}
                                                onMove={(to) => patch("helpCenter", { ...helpCenter, topics: move(helpCenter.topics, i, to) })}
                                                onRemove={() => patch("helpCenter", { ...helpCenter, topics: helpCenter.topics.filter((_, j) => j !== i) })}
                                            />
                                        </div>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <AdminField label="Descripción">
                                                <AdminInput value={t.description} maxLength={140} onChange={(e) => setTopic({ description: e.target.value })} />
                                            </AdminField>
                                            <AdminField label="Enlace" description="Ruta de la tienda, p. ej. /hc/proceso-de-compra">
                                                <AdminInput value={t.href} onChange={(e) => setTopic({ href: e.target.value.trim() })} />
                                            </AdminField>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={helpCenter.topics.length >= 12}
                            onClick={() => patch("helpCenter", { ...helpCenter, topics: [...helpCenter.topics, { title: "", description: "", href: "/hc/", icon: "help-circle" }] })}
                        >
                            <Plus className="size-4" /> Añadir tema ({helpCenter.topics.length}/12)
                        </Button>
                    </Card>

                    <Card title="Página &quot;Próximamente&quot;" description="Se muestra en /proximamente mientras la tienda no está abierta.">
                        <AdminField label="Título">
                            <AdminInput value={comingSoon.title} maxLength={80} onChange={(e) => patch("comingSoon", { ...comingSoon, title: e.target.value })} />
                        </AdminField>
                        <AdminField label="Mensaje">
                            <AdminTextarea value={comingSoon.message} maxLength={500} onChange={(e) => patch("comingSoon", { ...comingSoon, message: e.target.value })} />
                        </AdminField>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
