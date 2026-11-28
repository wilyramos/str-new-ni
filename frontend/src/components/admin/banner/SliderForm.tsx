"use client";
// File: frontend/src/components/admin/banner/SliderForm.tsx
// Banner del slider: solo imagen (o vídeo) y enlace. El texto, el diseño y las fechas se quitaron:
// el banner se muestra a sangre tal como se sube.

import { AdminField } from "@/components/admin/ui/form/AdminField";
import { AdminInput } from "@/components/admin/ui/form/AdminInput";
import { AdminNotice } from "@/components/admin/ui/form/AdminNotice";
import { FormMediaField } from "@/components/form/FormMediaField";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SliderBanner } from "@/features/slider/schemas/slider.schema";

interface SliderFormProps {
    initialData?: SliderBanner;
    fields?: Record<string, string>;
    fieldErrors?: Record<string, string[]>;
    generalError?: string;
}

export default function SliderForm({ initialData, fields, fieldErrors, generalError }: SliderFormProps) {
    const val = (name: string, fallback?: string | number | null) => fields?.[name] ?? (fallback == null ? "" : String(fallback));
    const err = (name: string) => fieldErrors?.[name]?.[0];

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {generalError && (
                <div className="lg:col-span-3">
                    <AdminNotice tone="warning">{generalError}</AdminNotice>
                </div>
            )}

            {/* Imagen o vídeo */}
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle className="text-sm font-semibold">Imagen del banner</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <AdminNotice tone="info">
                        Sube una imagen horizontal (2000 × 600 px aprox.). Si añades un vídeo, se reproduce en lugar de la imagen.
                    </AdminNotice>

                    <FormMediaField
                        name="media.imageUrl"
                        folder="general"
                        label="Imagen"
                        defaultValue={val("media.imageUrl", initialData?.media?.imageUrl)}
                        multiple={false}
                        maxFiles={1}
                        accept="image"
                        onChange={() => {}}
                    />

                    <FormMediaField
                        name="media.mobileImageUrl"
                        folder="general"
                        label="Imagen para móvil (opcional)"
                        defaultValue={val("media.mobileImageUrl", initialData?.media?.mobileImageUrl)}
                        multiple={false}
                        maxFiles={1}
                        accept="image"
                        onChange={() => {}}
                    />

                    <FormMediaField
                        name="media.videoUrl"
                        folder="general"
                        label="Vídeo (opcional)"
                        defaultValue={val("media.videoUrl", initialData?.media?.videoUrl)}
                        multiple={false}
                        maxFiles={1}
                        accept="video"
                        onChange={() => {}}
                    />

                    <input type="hidden" name="media.objectFit" value="cover" />
                    <input type="hidden" name="design.layout" value="image-only" />
                    <input type="hidden" name="design.theme" value="dark" />
                </CardContent>
            </Card>

            {/* Datos */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-semibold">Datos</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                    <AdminField label="Nombre interno" required error={err("title")} description="Solo se ve en el panel.">
                        <AdminInput name="title" defaultValue={val("title", initialData?.title)} hasError={Boolean(err("title"))} />
                    </AdminField>

                    <AdminField label="Enlace al hacer clic" error={err("destUrl")} description="Ruta de la tienda, p. ej. /catalogo/ofertas">
                        <AdminInput name="destUrl" defaultValue={val("destUrl", initialData?.destUrl)} hasError={Boolean(err("destUrl"))} />
                    </AdminField>

                    <AdminField label="Orden" error={err("order")} description="Los banners se muestran del menor al mayor.">
                        <AdminInput type="number" min={0} name="order" defaultValue={val("order", initialData?.order ?? 0)} />
                    </AdminField>

                    <label className="flex cursor-pointer items-center justify-between border-t border-border-primary pt-5 text-sm">
                        <span className="font-medium">Abrir en otra pestaña</span>
                        <input type="hidden" name="openInNewTab" value="false" />
                        <input
                            type="checkbox"
                            name="openInNewTab"
                            value="true"
                            defaultChecked={initialData?.openInNewTab ?? false}
                            className="size-4 accent-brand-primary"
                        />
                    </label>

                    <label className="flex cursor-pointer items-center justify-between border-t border-border-primary pt-5 text-sm">
                        <span className="font-medium">Activo</span>
                        <input type="hidden" name="isActive" value="false" />
                        <input
                            type="checkbox"
                            name="isActive"
                            value="true"
                            defaultChecked={initialData?.isActive ?? true}
                            className="size-4 accent-brand-primary"
                        />
                    </label>
                </CardContent>
            </Card>
        </div>
    );
}
