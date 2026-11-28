"use client";

// File: frontend/src/features/product/components/admin/products/form/ProductSpecsSection.tsx
// Especificaciones del producto (atributos de la categoría que NO son variante, p. ej. material).
// Los valores se ven directamente en el formulario. Las variantes (talla, color) van en su propia sección.

import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ProductAttributeDetail } from "@/features/product/schemas/product.schema";

export interface SpecDefinition {
    name: string;
    label: string;
    values: string[];
    valueLabels: Record<string, string>;
    icon?: string | null;
}

const NONE = "_none";

interface Props {
    definitions: SpecDefinition[];
    initialValues: Record<string, string>;
    atributosDetalle: Record<string, ProductAttributeDetail>;
    onFeaturedChange: (name: string, isFeatured: boolean) => void;
}

export default function ProductSpecsSection({ definitions, initialValues, atributosDetalle, onFeaturedChange }: Props) {
    // Solo se guardan valores de atributos que existen en la categoría actual.
    const [values, setValues] = useState<Record<string, string>>(() =>
        Object.fromEntries(definitions.filter((d) => initialValues[d.name]).map((d) => [d.name, initialValues[d.name]])),
    );

    const setValue = (name: string, value: string) =>
        setValues((prev) => {
            const next = { ...prev };
            if (value === NONE) delete next[name];
            else next[name] = value;
            return next;
        });

    return (
        <div className="space-y-4">
            <input type="hidden" name="atributos" value={JSON.stringify(values)} />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {definitions.map((def) => {
                    const current = values[def.name];
                    const featured = atributosDetalle[def.name]?.isFeatured ?? false;
                    return (
                        <div key={def.name} className="space-y-2 rounded-md border border-border-primary/60 p-3">
                            <Label className="text-[11px] font-bold uppercase tracking-wider text-text-tertiary">{def.label}</Label>
                            <Select value={current ?? NONE} onValueChange={(v) => setValue(def.name, v)}>
                                <SelectTrigger className="h-10 w-full text-sm">
                                    <SelectValue placeholder="Sin especificar" />
                                </SelectTrigger>
                                <SelectContent className="border border-border-primary bg-surface-primary text-text-primary">
                                    <SelectItem value={NONE} className="italic text-text-tertiary">
                                        Sin especificar
                                    </SelectItem>
                                    {def.values.map((v) => (
                                        <SelectItem key={v} value={v}>
                                            {def.valueLabels[v] ?? v}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <div className="flex items-center justify-between gap-3 pt-1">
                                <Label htmlFor={`featured-${def.name}`} className={`text-xs ${current ? "text-text-secondary" : "text-text-disabled"}`}>
                                    Mostrar en la ficha del producto
                                </Label>
                                <Switch
                                    id={`featured-${def.name}`}
                                    disabled={!current}
                                    checked={featured}
                                    onCheckedChange={(checked: boolean) => onFeaturedChange(def.name, checked)}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
