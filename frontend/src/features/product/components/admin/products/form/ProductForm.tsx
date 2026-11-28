"use client";

// File: frontend/src/features/product/components/admin/products/form/ProductForm.tsx
// Orden del formulario (de arriba abajo):
//   1. Información básica  → nombre, categoría, marca, línea, descripción breve
//   2. Multimedia          → galería de imágenes
//   3. Especificaciones    → atributos de la categoría que no son variante (p. ej. material)
//   4. Precio              → precio de venta, precio tachado y costo interno
//   5. Inventario y envío  → stock, SKU, código (sin variantes) o stock calculado (con variantes)
//   6. Variantes           → talla, color, etc. con precio, stock y fotos por combinación
// Barra lateral: estado y colecciones, SEO.

import { useState, useMemo, useCallback } from "react";
import { Info, Layers, Package, Truck, Zap } from "lucide-react";

import type { ProductAttributeDetail, ProductWithCategory } from "@/features/product/schemas/product.schema";
import type { CategoryListResponse } from "@/features/category/schemas/category.schema";
import type { TBrand } from "@/features/brand/schemas/brands";
import type { ProductLine } from "@/features/line/schemas/line.schema";
import type { Collection } from "@/features/collection/schemas/collection.schema";

import { AdminInput } from "@/components/admin/ui/form/AdminInput";
import { LabelWithTooltip } from "@/components/shared/LabelWithTooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PRICING_RULES, calculateSuggestedPrice } from "@/lib/pricing-rules";

import ProductSpecsSection, { type SpecDefinition } from "@/features/product/components/admin/products/form/ProductSpecsSection";
import ProductSwitches from "@/features/product/components/admin/products/form/ProductSwitches";
import DescriptionField from "@/features/product/components/admin/products/form/DescriptionField";
import BrandCombobox from "@/features/product/components/admin/products/form/BrandCombobox";
import ProductVariantsForm from "@/features/product/components/admin/products/form/ProductVariantsForm";
import SEOProduct from "@/features/product/components/admin/products/form/SEOProduct";
import BarcodeInput from "@/features/product/components/admin/products/barcode/BarcodeInput";
import { FormMediaField } from "@/components/form/FormMediaField";
import { categoryIdOf } from "@/features/product/schemas/product.schema";

const SECTION_CLASS = "space-y-6 rounded-lg border border-border-primary bg-surface-primary p-6";

export default function ProductForm({
    product,
    categorias,
    brands,
    lines,
    allCollections,
}: {
    product?: ProductWithCategory;
    categorias: CategoryListResponse;
    brands: TBrand[];
    lines: ProductLine[];
    allCollections: Collection[];
}) {
    const initialBrandId = typeof product?.brand === "object" ? product?.brand?._id : product?.brand;
    const initialLineId = typeof product?.line === "object" ? product?.line?._id : product?.line;

    // Clasificación
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(categoryIdOf(product));
    const [selectedBrandId, setSelectedBrandId] = useState<string | undefined>(initialBrandId);
    const [masterImages] = useState<string[]>(() => Array.from(new Set(product?.imagenes || [])));

    // Precio
    const [costValue, setCostValue] = useState<number>(product?.costo ? parseFloat(product.costo.toString()) : 0);
    const [priceValue, setPriceValue] = useState<number>(product?.precio ? parseFloat(product.precio.toString()) : 0);
    const [manualPriceOverride, setManualPriceOverride] = useState<boolean>(!!product?.precio);

    // Inventario
    const [, setBarcode] = useState(product?.barcode || "");
    const [variantStockTotal, setVariantStockTotal] = useState<number>(product?.stock ?? 0);

    // Atributos de especificación con "mostrar en la ficha"
    const [atributosDetalle, setAtributosDetalle] = useState<Record<string, ProductAttributeDetail>>(
        (product?.atributosDetalle as Record<string, ProductAttributeDetail>) || {}
    );
    const handleFeaturedChange = (attrName: string, isFeatured: boolean) => {
        setAtributosDetalle((prev) => ({ ...prev, [attrName]: { isFeatured } }));
    };

    // Marcas y líneas: la línea depende de la marca
    const filteredLines = useMemo(() => {
        if (!selectedBrandId) return [];
        return lines.filter((line) => {
            const lineBrandId = typeof line.brand === "object" ? line.brand._id : line.brand;
            return lineBrandId === selectedBrandId;
        });
    }, [selectedBrandId, lines]);

    // Atributos de la categoría, separados en especificaciones y variantes
    const currentCategory = useMemo(() => categorias.find((c) => c._id === selectedCategoryId), [selectedCategoryId, categorias]);
    const categoryAttributes = useMemo(
        () =>
            (currentCategory?.attributeIds || []).map((attr) => ({
                name: attr.key,
                label: attr.label,
                values: attr.values.map((v) => v.key),
                valueLabels: Object.fromEntries(attr.values.map((v) => [v.key, v.label])),
                icon: attr.icon || null,
                isVariant: attr.isVariant,
            })),
        [currentCategory],
    );
    const specDefinitions: SpecDefinition[] = categoryAttributes.filter((a) => !a.isVariant);
    const hasVariantAttributes = categoryAttributes.some((a) => a.isVariant);

    // Precio sugerido según margen
    const applicablePricingRule = useMemo(
        () => PRICING_RULES.find((rule) => costValue >= rule.minCost && costValue < rule.maxCost),
        [costValue],
    );
    const suggestedPrice = useMemo(() => {
        if (costValue <= 0 || !applicablePricingRule) return 0;
        return calculateSuggestedPrice(costValue, applicablePricingRule.defaultMargin);
    }, [costValue, applicablePricingRule]);

    const handleCostChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value ? parseFloat(e.target.value) : 0;
            setCostValue(value);
            if (!manualPriceOverride) setPriceValue(suggestedPrice);
        },
        [manualPriceOverride, suggestedPrice],
    );

    const handlePriceChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value ? parseFloat(e.target.value) : 0;
        setPriceValue(value);
        setManualPriceOverride(true);
    }, []);

    const profitMargin = useMemo(() => {
        if (costValue <= 0 || priceValue <= 0) return 0;
        return ((priceValue - costValue) / priceValue) * 100;
    }, [costValue, priceValue]);

    return (
        <div className="grid select-none grid-cols-1 gap-4 p-0 text-text-primary lg:grid-cols-4">
            {/* =================== COLUMNA PRINCIPAL =================== */}
            <div className="space-y-4 lg:col-span-3">
                {/* 1. INFORMACIÓN BÁSICA */}
                <section className={SECTION_CLASS}>
                    <SectionHeader icon={Info} title="Información básica" />

                    <div className="space-y-1">
                        <LabelWithTooltip htmlFor="nombre" label="Nombre del producto" required tooltip="El nombre que verá el cliente en la tienda." />
                        <AdminInput id="nombre" name="nombre" defaultValue={product?.nombre} />
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="space-y-1">
                            <LabelWithTooltip htmlFor="categoria-select" label="Categoría" required tooltip="Define qué especificaciones y variantes tiene el producto." />
                            <input type="hidden" name="categoria" value={selectedCategoryId ?? ""} />
                            <Select value={selectedCategoryId ?? ""} onValueChange={setSelectedCategoryId}>
                                <SelectTrigger id="categoria-select" className="w-full">
                                    <SelectValue placeholder="Seleccionar categoría" />
                                </SelectTrigger>
                                <SelectContent className="border border-border-primary bg-surface-primary text-text-primary">
                                    {categorias.map((cat) => (
                                        <SelectItem key={cat._id} value={cat._id}>
                                            {cat.nombre}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <LabelWithTooltip htmlFor="brand" label="Marca" required tooltip="La marca a la que pertenece el producto." />
                            <BrandCombobox brands={brands} value={selectedBrandId} onChange={(val) => setSelectedBrandId(val)} />
                            <input type="hidden" name="brand" value={selectedBrandId || ""} />
                        </div>

                        <div className="space-y-1">
                            <LabelWithTooltip htmlFor="line" label="Línea" tooltip="Subgrupo de la marca (opcional)." />
                            <Select key={selectedBrandId} name="line" defaultValue={initialLineId}>
                                <SelectTrigger disabled={!selectedBrandId || filteredLines.length === 0} className="w-full">
                                    <SelectValue placeholder={!selectedBrandId ? "Primero elige una marca" : "Opcional"} />
                                </SelectTrigger>
                                <SelectContent className="border border-border-primary bg-surface-primary text-text-primary">
                                    {filteredLines.map((line) => (
                                        <SelectItem key={line._id} value={line._id}>
                                            {line.nombre}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <DescriptionField initial={product?.descripcion?.replace(/<[^>]+>/g, "").trim() ?? ""} />
                    </div>
                </section>

                {/* 2. MULTIMEDIA */}
                <section className={SECTION_CLASS}>
                    <FormMediaField
                        name="imagenes"
                        label="Fotos del producto"
                        folder="products"
                        defaultValue={masterImages}
                        multiple={true}
                        maxFiles={15}
                        accept="both"
                    />
                </section>

                {/* 3. ESPECIFICACIONES (atributos que no son variante) */}
                {specDefinitions.length === 0 && <input type="hidden" name="atributos" value="{}" />}
                {specDefinitions.length > 0 && (
                    <section className={SECTION_CLASS}>
                        <SectionHeader icon={Layers} title="Especificaciones" hint="Características fijas del producto, como material o composición. Son iguales para todas sus variantes." />
                        <ProductSpecsSection
                            key={selectedCategoryId}
                            definitions={specDefinitions}
                            initialValues={(product?.atributos as Record<string, string>) ?? {}}
                            atributosDetalle={atributosDetalle}
                            onFeaturedChange={handleFeaturedChange}
                        />
                    </section>
                )}

                {/* 4. PRECIO */}
                <section className={SECTION_CLASS}>
                    <SectionHeader icon={Zap} title="Precio" hint="El costo es interno: no se muestra al cliente." />

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                                <LabelWithTooltip htmlFor="precio" label="Precio de venta" required tooltip="Precio final. Editarlo sustituye la sugerencia automática del costo." />
                                {manualPriceOverride && suggestedPrice > 0 && (
                                    <span className="rounded bg-status-warning-light px-2 py-0.5 text-[10px] font-medium text-status-warning-text">Manual</span>
                                )}
                            </div>
                            <AdminInput type="number" id="precio" name="precio" value={priceValue || ""} onChange={handlePriceChange} placeholder="0.00" step="0.01" />
                        </div>

                        <div className="space-y-1">
                            <LabelWithTooltip htmlFor="precioComparativo" label="Precio tachado" tooltip="Precio anterior. Se muestra tachado para indicar el descuento." />
                            <AdminInput
                                type="number"
                                id="precioComparativo"
                                name="precioComparativo"
                                defaultValue={product?.precioComparativo ?? undefined}
                                placeholder="Opcional"
                                step="0.01"
                            />
                        </div>

                        <div className="space-y-1">
                            <LabelWithTooltip htmlFor="costo" label="Costo unitario (interno)" required tooltip="Lo que te cuesta el producto. Con este valor se calcula el precio sugerido." />
                            <AdminInput type="number" id="costo" name="costo" value={costValue || ""} onChange={handleCostChange} placeholder="0.00" step="0.01" />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-md bg-surface-secondary/50 px-4 py-3 text-sm">
                        <span className="text-text-tertiary">
                            Sugerido:{" "}
                            <strong className="text-text-primary">{suggestedPrice > 0 ? `S/ ${suggestedPrice.toFixed(2)}` : "—"}</strong>
                            {applicablePricingRule && suggestedPrice > 0 && <span className="ml-1 text-xs">({applicablePricingRule.defaultMargin}% de margen)</span>}
                        </span>
                        {priceValue > 0 && costValue > 0 && (
                            <>
                                <span className="text-text-tertiary">
                                    Margen real: <strong className="text-text-primary">{profitMargin.toFixed(1)}%</strong>
                                </span>
                                <span className="text-text-tertiary">
                                    Ganancia: <strong className="text-text-primary">S/ {(priceValue - costValue).toFixed(2)}</strong>
                                </span>
                            </>
                        )}
                    </div>
                </section>

                {/* 5. INVENTARIO Y ENVÍO */}
                <section className={SECTION_CLASS}>
                    <SectionHeader icon={Package} title="Inventario" />

                    {hasVariantAttributes ? (
                        <div className="rounded-md border border-border-primary/60 bg-surface-secondary/40 px-4 py-3 text-sm text-text-secondary">
                            Este producto tiene variantes: el stock, el SKU y el código de barras se definen en cada variante.
                            <span className="mt-1 block text-text-primary">
                                Stock total: <strong>{variantStockTotal}</strong> unidades
                            </span>
                            {/* El stock del producto es la suma de sus variantes */}
                            <input type="hidden" name="stock" value={variantStockTotal} />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div className="space-y-1">
                                <LabelWithTooltip htmlFor="stock" label="Stock" tooltip="Unidades disponibles." />
                                <AdminInput type="number" id="stock" name="stock" defaultValue={product?.stock} min="0" />
                            </div>
                            <div className="space-y-1">
                                <LabelWithTooltip htmlFor="sku" label="SKU" tooltip="Código interno único del producto." />
                                <AdminInput id="sku" name="sku" defaultValue={product?.sku} placeholder="Ej.: VES-FLO-01" />
                            </div>
                            <BarcodeInput defaultValue={product?.barcode} onChange={(value) => setBarcode(value)} />
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="space-y-1">
                            <SectionSubHeader icon={Truck} title="Envío" />
                            <LabelWithTooltip htmlFor="diasEnvio" label="Días de despacho" tooltip="Días que tarda en salir el pedido." />
                            <AdminInput type="number" id="diasEnvio" name="diasEnvio" defaultValue={product?.diasEnvio ?? 1} min="1" />
                        </div>
                    </div>
                </section>

                {/* 6. VARIANTES */}
                {hasVariantAttributes && (
                    <section className={SECTION_CLASS}>
                        <ProductVariantsForm
                            product={product}
                            categoryAttributes={categoryAttributes}
                            onStockTotalChange={setVariantStockTotal}
                        />
                    </section>
                )}
            </div>

            {/* =================== COLUMNA LATERAL =================== */}
            <aside className="space-y-4">
                <div className="sticky top-6 space-y-4">
                    <div className="rounded-lg border border-border-primary bg-surface-primary p-6">
                        <ProductSwitches product={product} allCollections={allCollections} />
                    </div>
                    <SEOProduct product={product} />
                </div>
            </aside>
        </div>
    );
}

function SectionHeader({ icon: Icon, title, hint }: { icon: React.ComponentType<{ className?: string }>; title: string; hint?: string }) {
    return (
        <div className="space-y-1">
            <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-brand-accent" />
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-text-primary">{title}</h2>
            </div>
            {hint && <p className="text-xs text-text-tertiary">{hint}</p>}
        </div>
    );
}

function SectionSubHeader({ icon: Icon, title }: { icon: React.ComponentType<{ className?: string }>; title: string }) {
    return (
        <div className="flex items-center gap-2">
            <Icon className="h-3.5 w-3.5 text-text-tertiary" />
            <span className="text-xs font-semibold text-text-secondary">{title}</span>
        </div>
    );
}
