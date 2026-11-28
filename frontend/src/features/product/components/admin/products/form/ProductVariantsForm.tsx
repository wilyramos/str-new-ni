// File: frontend/components/admin/products/ProductVariantsForm.tsx
"use client";

import { useState, useMemo, useEffect } from "react";
import type { Variant, ProductWithCategory } from "@/features/product/schemas/product.schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectTrigger,
    SelectContent,
    SelectItem,
    SelectValue,
} from "@/components/ui/select";
import { Trash2, Plus, AlertCircle, ArrowUpDown } from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import Image from "next/image";

import { FormMediaField } from "@/components/form/FormMediaField";

interface CategoryAttr {
    name: string;            // clave estable del atributo
    label?: string;          // texto para mostrar
    values: string[];        // claves de valor
    valueLabels?: Record<string, string>;
    isVariant?: boolean;
}

interface Props {
    product?: ProductWithCategory;
    categoryAttributes: CategoryAttr[];
    /** Recibe la suma de stock de todas las variantes (el stock del producto se calcula así). */
    onStockTotalChange?: (total: number) => void;
}

export default function ProductVariantsForm({
    product,
    categoryAttributes,
    onStockTotalChange,
}: Props) {
    const variantAttributes = categoryAttributes.filter((attr) => attr.isVariant);

    const [variants, setVariants] = useState<Variant[]>(product?.variants ?? []);
    const [errors, setErrors] = useState<string[]>([]);
    const [openItems, setOpenItems] = useState<string[]>([]);
    const [sortMethod, setSortMethod] = useState<string>("default");

    useEffect(() => {
        onStockTotalChange?.(variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0));
        // eslint-disable-next-line react-hooks/exhaustive-deps -- solo cuando cambian las variantes
    }, [variants]);

    const getValidationErrors = (currentVariants: Variant[]) => {
        const newErrors: string[] = [];
        if (!variantAttributes.length) return newErrors;

        const usedAttrsPerVariant = currentVariants.map((variant) => {
            return Object.entries(variant.atributos)
                .filter(([, val]) => val && val.trim() !== "")
                .map(([key]) => key);
        });

        const referenceAttrs = usedAttrsPerVariant.find(attrs => attrs.length > 0) ?? [];

        usedAttrsPerVariant.forEach((attrs, index) => {
            referenceAttrs.forEach((refAttr) => {
                if (!attrs.includes(refAttr)) {
                    newErrors.push(`La variante #${index + 1} requiere un valor para "${refAttr}".`);
                }
            });

            const extraAttrs = attrs.filter(a => !referenceAttrs.includes(a));
            if (extraAttrs.length) {
                newErrors.push(`La variante #${index + 1} tiene atributos extra: ${extraAttrs.join(", ")}.`);
            }
        });
        return newErrors;
    };

    const handleSort = (method: string) => {
        setSortMethod(method);
        if (method === "default") return;

        const sorted = [...variants].sort((a, b) => {
            if (method === "incomplete") {
                const aIncomplete = variantAttributes.some(attr => !a.atributos[attr.name]);
                const bIncomplete = variantAttributes.some(attr => !b.atributos[attr.name]);
                return aIncomplete === bIncomplete ? 0 : aIncomplete ? -1 : 1;
            }
            if (method === "alphabetical") {
                const aSummary = variantAttributes.map(attr => a.atributos[attr.name] || "").join("");
                const bSummary = variantAttributes.map(attr => b.atributos[attr.name] || "").join("");
                return aSummary.localeCompare(bSummary);
            }
            if (method === "price") return (a.precio || 0) - (b.precio || 0);
            if (method === "stock") return (a.stock || 0) - (b.stock || 0);
            return 0;
        });
        setVariants(sorted);
    };

    const addVariant = (event: React.FormEvent) => {
        event.preventDefault();
        const attributes: Record<string, string> = {};
        variantAttributes.forEach((attr) => (attributes[attr.name] = ""));

        const newVariant: Variant = {
            _id: crypto.randomUUID(),
            precio: 0,
            precioComparativo: 0,
            stock: 0,
            sku: "",
            barcode: "",
            atributos: attributes,
            imagenes: [],
        };

        const nextVariants = [...variants, newVariant];
        setVariants(nextVariants);
        setErrors(getValidationErrors(nextVariants));
        setOpenItems((prev) => [...prev, newVariant._id!]);
        setSortMethod("default");
    };

    const updateVariant = <K extends keyof Variant>(index: number, key: K, value: Variant[K]) => {
        const nextVariants = [...variants];
        nextVariants[index] = { ...nextVariants[index], [key]: value };
        setVariants(nextVariants);
        setErrors(getValidationErrors(nextVariants));
    };

    const updateAttribute = (index: number, attrName: string, value: string) => {
        const nextVariants = [...variants];
        nextVariants[index] = {
            ...nextVariants[index],
            atributos: { ...nextVariants[index].atributos, [attrName]: value },
        };
        setVariants(nextVariants);
        setErrors(getValidationErrors(nextVariants));
    };

    const removeVariant = (index: number) => {
        const nextVariants = variants.filter((_, i) => i !== index);
        setVariants(nextVariants);
        setErrors(getValidationErrors(nextVariants));
    };

    const variantsToSubmit = useMemo(() => variants.map(v => ({
        ...v,
        atributos: Object.fromEntries(
            Object.entries(v.atributos).filter(([key]) =>
                variantAttributes.some(c => c.name === key)
            )
        ),
        imagenes: v.imagenes ?? [],
    })), [variants, variantAttributes]);

    if (!variantAttributes?.length) {
        return (
            <div className="text-xs italic text-text-tertiary/60 font-medium text-center py-4 bg-surface-secondary/30 border border-border-primary/40 rounded-sm">
                La categoría seleccionada no tiene atributos configurados para generar variantes.
            </div>
        );
    }

    return (
        <div className="space-y-4 p-0 bg-surface-primary text-text-primary">
            <div className="flex justify-between items-center border-b border-border-primary/40 pb-3">
                <div className="space-y-0.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-primary">Variantes del Producto</h3>
                    <p className="text-[11px] text-text-tertiary font-medium">Gestiona precios, stock y fotos específicas por combinación.</p>
                </div>

                {variants.length > 1 && (
                    <div className="flex items-center gap-1.5">
                        <ArrowUpDown className="w-3.5 h-3.5 text-text-tertiary/60" />
                        <Select value={sortMethod} onValueChange={handleSort}>
                            <SelectTrigger className="h-8 w-[150px] text-[10px] uppercase font-bold bg-surface-primary border border-border-primary/40 rounded-sm outline-none">
                                <SelectValue placeholder="Ordenar" />
                            </SelectTrigger>
                            <SelectContent className="bg-surface-primary border border-border-primary rounded-sm text-text-primary">
                                <SelectItem value="default" className="text-xs">Orden original</SelectItem>
                                <SelectItem value="incomplete" className="text-xs">Incompletas primero</SelectItem>
                                <SelectItem value="alphabetical" className="text-xs">Alfabético</SelectItem>
                                <SelectItem value="price" className="text-xs">Menor Precio</SelectItem>
                                <SelectItem value="stock" className="text-xs">Menor Stock</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>

            {errors.length > 0 && (
                <div className="bg-status-error/5 border border-status-error/10 text-status-error p-3 rounded-sm text-[11px] space-y-1">
                    <div className="flex items-center gap-1.5 font-bold uppercase tracking-wide">
                        <AlertCircle className="w-3.5 h-3.5" /> <span>Errores de configuración:</span>
                    </div>
                    <ul className="list-disc list-inside opacity-90 font-medium pl-0.5">
                        {errors.slice(0, 3).map((err, i) => <li key={i}>{err}</li>)}
                        {errors.length > 3 && <li>... y {errors.length - 3} avisos más.</li>}
                    </ul>
                </div>
            )}

            <Accordion type="multiple" value={openItems} onValueChange={setOpenItems} className="space-y-2">
                {variants.map((variant, index) => {
                    const isIncomplete = variantAttributes.some(attr => !variant.atributos[attr.name]);
                    const summary = variantAttributes
                        .map((attr) => variant.atributos[attr.name])
                        .filter(Boolean)
                        .join(" / ");

                    return (
                        <AccordionItem
                            key={variant._id}
                            value={variant._id!}
                            className={`border rounded-sm px-3 overflow-hidden transition-colors outline-none ${isIncomplete ? "bg-status-error/3 border-status-error/20" : "bg-surface-primary border-border-primary/60"}`}
                        >
                            <AccordionTrigger className="hover:no-underline py-3.5 outline-none focus-visible:text-brand-accent">
                                <div className="flex w-full items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-sm bg-surface-secondary flex items-center justify-center border border-border-primary/40 overflow-hidden relative">
                                            {variant.imagenes?.[0] ? (
                                                <Image src={variant.imagenes[0]} alt="" fill sizes="32px" className="object-contain p-0.5 mix-blend-multiply" priority={false} />
                                            ) : (
                                                <span className="text-[10px] font-bold text-text-tertiary/40">#{(index + 1)}</span>
                                            )}
                                        </div>
                                        <div className="text-start">
                                            <p className={`text-xs font-bold uppercase tracking-wide ${!summary ? 'text-text-tertiary/60 italic' : 'text-text-primary'}`}>
                                                {summary || "Variante nueva"}
                                            </p>
                                            <p className="text-[10px] text-text-tertiary font-medium">SKU: {variant.sku || '—'}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-wider pr-2">
                                        <div className="flex flex-col items-end">
                                            <span className="text-text-tertiary/60 font-semibold">Precio</span>
                                            <span className="text-text-primary">S/ {variant.precio || '0.00'}</span>
                                        </div>
                                        <div className="flex flex-col items-end border-l border-border-primary/40 pl-4">
                                            <span className="text-text-tertiary/60 font-semibold">Stock</span>
                                            <span className={variant.stock === 0 ? 'text-status-error font-black' : 'text-text-primary'}>{variant.stock}</span>
                                        </div>
                                    </div>
                                </div>
                            </AccordionTrigger>

                            <AccordionContent className="pt-2 pb-5 space-y-4 border-t border-border-primary/40">

                                {/* MULTIMEDIA ESPECÍFICA POR VARIANTE */}
                                <div className="p-4 rounded-md border border-[color:var(--color-border)] bg-surface-secondary/10 space-y-2">
                                    <FormMediaField
                                        name={`variant_images_${variant._id}`}
                                        label="Imágenes de la Variante"
                                        folder="products"
                                        defaultValue={variant.imagenes || []}
                                        multiple={true}
                                        maxFiles={5}
                                        accept="image"
                                        onChange={(urls) => updateVariant(index, "imagenes", urls)}
                                    />
                                </div>

                                {/* ATRIBUTOS */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    {variantAttributes.map((attr) => (
                                        <div key={attr.name} className="space-y-1">
                                            <Label className={`text-[10px] font-bold uppercase tracking-wider ${!variant.atributos[attr.name] ? 'text-status-error' : 'text-text-tertiary'}`}>
                                                {attr.label ?? attr.name}
                                            </Label>
                                            <Select
                                                value={variant.atributos[attr.name] || ""}
                                                onValueChange={(val) => updateAttribute(index, attr.name, val === "__none__" ? "" : val)}
                                            >
                                                <SelectTrigger className="h-9 text-xs bg-surface-secondary border border-border-primary/40 rounded-sm text-text-primary outline-none">
                                                    <SelectValue placeholder="Seleccionar..." />
                                                </SelectTrigger>
                                                <SelectContent className="bg-surface-primary border border-border-primary rounded-sm text-text-primary">
                                                    <SelectItem value="__none__" className="text-xs italic text-text-tertiary/60">— Ninguno —</SelectItem>
                                                    {attr.values.map((val) => (
                                                        <SelectItem key={val} value={val} className="text-xs">{attr.valueLabels?.[val] ?? val}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    ))}
                                </div>

                                {/* DATOS COMERCIALES */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-1">
                                    <div className="space-y-1">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">Precio Venta</Label>
                                        <Input
                                            type="number"
                                            className="h-9 bg-surface-secondary border border-border-primary/40 rounded-sm text-xs text-text-primary font-semibold"
                                            value={variant.precio}
                                            onChange={(e) => updateVariant(index, "precio", Number(e.target.value))}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">Precio Comparativo</Label>
                                        <Input
                                            type="number"
                                            className="h-9 bg-surface-secondary border border-border-primary/40 rounded-sm text-xs text-text-tertiary/80"
                                            value={variant.precioComparativo}
                                            onChange={(e) => updateVariant(index, "precioComparativo", Number(e.target.value))}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">Stock Disponible</Label>
                                        <Input
                                            type="number"
                                            className="h-9 bg-surface-secondary border border-border-primary/40 rounded-sm text-xs text-text-primary font-semibold"
                                            value={variant.stock}
                                            onChange={(e) => updateVariant(index, "stock", Number(e.target.value))}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">SKU Variante</Label>
                                        <Input
                                            className="h-9 bg-surface-secondary border border-border-primary/40 rounded-sm uppercase text-xs font-bold tracking-wider text-text-primary font-mono"
                                            value={variant.sku}
                                            onChange={(e) => updateVariant(index, "sku", e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end border-t border-border-primary/40 pt-3 mt-1">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeVariant(index)}
                                        className="h-8 text-[10px] font-bold uppercase tracking-wide text-status-error hover:bg-status-error/5 rounded-sm outline-none cursor-pointer"
                                    >
                                        <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                                        <span>Eliminar Variante</span>
                                    </Button>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    );
                })}
            </Accordion>

            <div className="pt-2 flex gap-3">
                <Button
                    type="button"
                    onClick={addVariant}
                    size="sm"
                    variant="outline"
                    className="flex-1 h-10 gap-1.5 border-dashed border border-border-primary/80 font-bold uppercase text-xs rounded-sm cursor-pointer hover:bg-surface-secondary/40"
                >
                    <Plus className="w-4 h-4 text-brand-accent" /> <span>Añadir Nueva Variante</span>
                </Button>
            </div>

            <input type="hidden" name="variants" value={errors.length === 0 ? JSON.stringify(variantsToSubmit) : "[]"} />
            <input type="hidden" name="variants_error" value={errors.length > 0 ? "true" : "false"} />
        </div>
    );
}