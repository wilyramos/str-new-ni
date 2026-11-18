"use client";

import { useState, useMemo, useCallback } from "react";
import { Info, Zap } from "lucide-react";

// Types
import type { ProductAttributeDetail } from "@/features/product/schemas/product.schema";
import type { ProductWithCategory } from "@/features/product/schemas/product.schema";
import type { CategoryListResponse } from "@/features/category/schemas/category.schema";
import type { TBrand } from "@/features/brand/schemas/brands";
import type { ProductLine } from "@/features/line/schemas/line.schema";
import type { Collection } from "@/features/collection/schemas/collection.schema";

// UI Components
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LabelWithTooltip } from "@/components/shared/LabelWithTooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Pricing Rules
import { PRICING_RULES, calculateSuggestedPrice } from "@/lib/pricing-rules";

// Custom Form Components
import ClientCategoryAttributes from "@/features/product/components/admin/products/form/ClientCategoryAttributes";
import ProductSwitches from "@/features/product/components/admin/products/form/ProductSwitches";
import SpecificationsSection from "@/features/product/components/admin/products/form/SpecificationsSection";
import RichTextEditorExtended from "@/components/editor/RichTextEditorExtended";
import BrandCombobox from "@/features/product/components/admin/products/form/BrandCombobox";
import ProductVariantsForm from "@/features/product/components/admin/products/form/ProductVariantsForm";
import ComplementaryProductsSection from "@/features/product/components/admin/products/form/ComplementaryProductsSection";
import SEOProduct from "@/features/product/components/admin/products/form/SEOProduct";
import TagsInput from "@/features/product/components/admin/products/form/TagsInput";
import ShippingDimensions from "@/features/product/components/admin/products/form/ShippingDimensions";
import BarcodeInput from "@/features/product/components/admin/products/barcode/BarcodeInput";
import { FormMediaField } from "@/components/form/FormMediaField";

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

    // States for categorization
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(product?.categoria?._id);
    const [selectedBrandId, setSelectedBrandId] = useState<string | undefined>(initialBrandId);
    const [masterImages] = useState<string[]>(() => Array.from(new Set(product?.imagenes || [])));

    // States for pricing logic
    const [costValue, setCostValue] = useState<number>(product?.costo ? parseFloat(product.costo.toString()) : 0);
    const [priceValue, setPriceValue] = useState<number>(product?.precio ? parseFloat(product.precio.toString()) : 0);
    const [manualPriceOverride, setManualPriceOverride] = useState<boolean>(!!product?.precio);
    const [, setBarcode] = useState(product?.barcode || "");

    // Tipado estricto del estado local mapeado desde Mongoose o Zod
    const [atributosDetalle, setAtributosDetalle] = useState<Record<string, ProductAttributeDetail>>(
        (product?.atributosDetalle as Record<string, ProductAttributeDetail>) || {}
    );

    // Tipado seguro y actualización estructurada de las especificaciones de metadata
    const handleUpdateAttributeDetail = (
        attrName: string,
        field: keyof ProductAttributeDetail,
        value: string | boolean | null | undefined
    ) => {
        setAtributosDetalle(prev => {
            const currentAttr = prev[attrName] || { value: "", icon: null, isFeatured: false };
            return {
                ...prev,
                [attrName]: {
                    ...currentAttr,
                    [field]: value
                }
            };
        });
    };

    // Filtered lines based on selected brand
    const filteredLines = useMemo(() => {
        if (!selectedBrandId) return [];
        return lines.filter(line => {
            const lineBrandId = typeof line.brand === "object" ? line.brand._id : line.brand;
            return lineBrandId === selectedBrandId;
        });
    }, [selectedBrandId, lines]);

    // Category attributes
    const currentCategory = useMemo(
        () => categorias.find((c) => c._id === selectedCategoryId),
        [selectedCategoryId, categorias]
    );
    const dynamicCategoryAttributes = (currentCategory?.attributeIds || []).map((attr) => ({
        name: attr.key,
        label: attr.label,
        values: attr.values.map((v) => v.key),
        valueLabels: Object.fromEntries(attr.values.map((v) => [v.key, v.label])),
        icon: attr.icon || null,
        isVariant: attr.isVariant,
    }));

    // Find applicable pricing rule based on cost
    const applicablePricingRule = useMemo(() => {
        return PRICING_RULES.find(rule => costValue >= rule.minCost && costValue < rule.maxCost);
    }, [costValue]);

    // Calculate suggested price
    const suggestedPrice = useMemo(() => {
        if (costValue <= 0 || !applicablePricingRule) return 0;
        return calculateSuggestedPrice(costValue, applicablePricingRule.defaultMargin);
    }, [costValue, applicablePricingRule]);

    // Handle cost change
    const handleCostChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value ? parseFloat(e.target.value) : 0;
        setCostValue(value);

        // Only update price if user hasn't manually overridden it
        if (!manualPriceOverride) {
            setPriceValue(suggestedPrice);
        }
    }, [manualPriceOverride, suggestedPrice]);

    // Handle price change (user manually entering)
    const handlePriceChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value ? parseFloat(e.target.value) : 0;
        setPriceValue(value);
        setManualPriceOverride(true);
    }, []);

    // Calculate profit margin
    const profitMargin = useMemo(() => {
        if (costValue <= 0 || priceValue <= 0) return 0;
        return ((priceValue - costValue) / priceValue) * 100;
    }, [costValue, priceValue]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 p-0 select-none text-text-primary">
            {/* Serialización limpia para el payload atómico enviado al backend */}
            <input type="hidden" name="atributosDetalle" value={JSON.stringify(atributosDetalle)} />

            {/* =================== COLUMNA PRINCIPAL (3/4) =================== */}
            <div className="lg:col-span-3 space-y-4">

                {/* 1. INFORMACIÓN BÁSICA Y CATEGORIZACIÓN */}
                <section className="p-5 border border-border-primary/60 bg-surface-primary space-y-5">
                    <div className="flex items-center gap-2 mb-1">
                        <Info className="w-4 h-4 text-action-cta" />
                        <h2 className="text-[11px] font-bold uppercase tracking-wider text-text-primary">Información General</h2>
                    </div>

                    <div className="space-y-4">
                        {/* Product Name */}
                        <div className="space-y-1">
                            <LabelWithTooltip
                                htmlFor="nombre"
                                label="Nombre del Producto"
                                required
                                tooltip="El nombre del producto que se mostrará en la tienda."
                            />
                            <Input
                                id="nombre"
                                name="nombre"
                                defaultValue={product?.nombre}
                                className="h-10 text-xs font-medium bg-surface-secondary border border-border-primary/40 focus:border-border-strong/60 transition-colors"
                            />
                        </div>

                        {/* Category, Brand, Line Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <ClientCategoryAttributes
                                categorias={categorias}
                                initialCategoryId={product?.categoria?._id}
                                currentAttributes={product?.atributos}
                                currentAtributosDetalle={atributosDetalle}
                                onAttributeDetailChange={handleUpdateAttributeDetail}
                                onCategoryChange={setSelectedCategoryId}
                            />
                            <div className="space-y-1">
                                <LabelWithTooltip
                                    htmlFor="brand"
                                    label="Marca"
                                    required
                                    tooltip="La marca a la que pertenece el producto."
                                />
                                <BrandCombobox
                                    brands={brands}
                                    value={selectedBrandId}
                                    onChange={(val) => setSelectedBrandId(val)}
                                />
                                <input type="hidden" name="brand" value={selectedBrandId || ""} />
                            </div>

                            <div className="space-y-1">
                                <LabelWithTooltip
                                    htmlFor="line"
                                    label="Línea / Familia"
                                    tooltip="La línea o familia a la que pertenece el producto."
                                />
                                <Select key={selectedBrandId} name="line" defaultValue={initialLineId}>
                                    <SelectTrigger
                                        disabled={!selectedBrandId || filteredLines.length === 0}
                                        className="w-full"
                                    >
                                        <SelectValue
                                            placeholder={!selectedBrandId ? "Selecciona marca" : "Selecciona línea"}
                                        />
                                    </SelectTrigger>
                                    <SelectContent className="bg-surface-primary border border-border-primary rounded-sm text-text-primary">
                                        {filteredLines.map((line) => (
                                            <SelectItem key={line._id} value={line._id}>
                                                {line.nombre}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. CONTENIDO VISUAL - GALERÍA MULTIMEDIA UNIFICADA */}
                <section className="p-5 border border-border-primary/60 bg-surface-primary space-y-4">
                    <FormMediaField
                        name="imagenes"
                        label="Galería Multimedia"
                        folder="products"
                        defaultValue={masterImages}
                        multiple={true}
                        maxFiles={15}
                        accept="both"
                    />
                </section>

                {/* 3. DESCRIPCIÓN ENRIQUECIDA */}
                <section className="p-5 border border-border-primary/60 bg-surface-primary space-y-3">
                    <Label className="text-[11px] font-bold uppercase tracking-wider text-text-primary">
                        Descripción Detallada
                    </Label>
                    <RichTextEditorExtended name="descripcion" initialHTML={product?.descripcion || ""} />
                </section>

                {/* 4. PRECIOS E INVENTARIO - REORGANIZADO CON PRICING RULES */}
                <section className="p-5 border border-border-primary/60 bg-surface-primary space-y-5">

                    {/* Pricing Section */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Zap className="w-4 h-4 text-action-cta" />
                            <h3 className="text-xs font-bold uppercase tracking-wider text-text-primary">
                                Precios y Márgenes
                            </h3>
                        </div>

                        {/* Cost & Suggested Price Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Costo Unitario */}
                            <div className="space-y-1">
                                <LabelWithTooltip
                                    htmlFor="costo"
                                    label="Costo Unitario"
                                    required
                                    tooltip="El costo unitario del producto. Esto calcula automáticamente el precio sugerido."
                                />
                                <Input
                                    type="number"
                                    id="costo"
                                    name="costo"
                                    value={costValue || ""}
                                    onChange={handleCostChange}
                                    placeholder="0.00"
                                    className="h-10 bg-surface-secondary border border-border-primary/40 focus:border-border-strong/60 text-xs font-medium"
                                    step="0.01"
                                />
                            </div>

                            {/* Precio Sugerido (Read-only) */}
                            <div className="space-y-1">
                                <LabelWithTooltip
                                    htmlFor="suggestedPrice"
                                    label="Precio Sugerido"
                                    tooltip={`Basado en margen: ${applicablePricingRule?.defaultMargin || 0}%. ${applicablePricingRule?.label || "Ingresa un costo válido"}`}
                                />
                                <div className="relative">
                                    <Input
                                        type="number"
                                        id="suggestedPrice"
                                        value={suggestedPrice > 0 ? suggestedPrice.toFixed(2) : ""}
                                        disabled
                                        placeholder="—"
                                        className="h-10 bg-surface-secondary text-xs font-medium border border-border-primary/40"
                                    />
                                    {suggestedPrice > 0 && (
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-action-cta">
                                            {applicablePricingRule?.defaultMargin}% margen
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Precio de Venta (Editable) */}
                            <div className="space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                    <LabelWithTooltip
                                        htmlFor="precio"
                                        label="Precio de Venta"
                                        required
                                        tooltip="Precio final de venta. Edita este campo para sobrescribir la sugerencia automática."
                                    />
                                    {manualPriceOverride && suggestedPrice > 0 && (
                                        <span className="text-[10px] font-medium text-status-warning-text bg-status-warning-light px-2 py-0.5 rounded">
                                            Manual
                                        </span>
                                    )}
                                </div>
                                <Input
                                    type="number"
                                    id="precio"
                                    name="precio"
                                    value={priceValue || ""}
                                    onChange={handlePriceChange}
                                    placeholder="0.00"
                                    className="h-10 font-bold text-text-primary bg-surface-secondary border border-border-primary/40 focus:border-border-strong/60 text-xs"
                                    step="0.01"
                                />
                            </div>
                        </div>

                        {/* Profit Margin Display */}
                        {priceValue > 0 && costValue > 0 && (
                            <div className="p-3 bg-surface-secondary/50 rounded border border-border-primary/40 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-text-tertiary">Margen de Ganancia Real:</span>
                                    <span className="text-sm font-bold text-text-primary">
                                        {profitMargin.toFixed(2)}%
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-text-tertiary">Ganancia Unitaria:</span>
                                    <span className="text-sm font-bold text-text-primary">
                                        S/. {(priceValue - costValue).toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Precio Comparativo (Optional) */}
                        <div className="space-y-1">
                            <LabelWithTooltip
                                htmlFor="precioComparativo"
                                label="Precio Regular (Tachado)"
                                tooltip="Precio anterior o precio regular. Se mostrará tachado para destacar el descuento."
                            />
                            <Input
                                type="number"
                                id="precioComparativo"
                                name="precioComparativo"
                                defaultValue={product?.precioComparativo ?? undefined}
                                placeholder="Opcional"
                                className="h-10 text-text-tertiary/80 bg-surface-secondary border border-border-primary/40 focus:border-border-strong/60 text-xs"
                                step="0.01"
                            />
                        </div>
                    </div>

                    {/* Inventory Section */}
                    <div className="pt-4 border-t border-border-primary/40 space-y-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {/* Stock Global */}
                            <div className="space-y-1">
                                <LabelWithTooltip
                                    htmlFor="stock"
                                    label="Stock Global"
                                    tooltip="La cantidad disponible del producto en inventario."
                                />
                                <Input
                                    type="number"
                                    id="stock"
                                    name="stock"
                                    defaultValue={product?.stock}
                                    className="h-10 bg-surface-secondary border border-border-primary/40 focus:border-border-strong/60 text-xs"
                                    min="0"
                                />
                            </div>

                            {/* SKU */}
                            <div className="space-y-1">
                                <LabelWithTooltip
                                    htmlFor="sku"
                                    label="SKU"
                                    required
                                    tooltip="El código de identificación único del producto."
                                />
                                <Input
                                    id="sku"
                                    name="sku"
                                    defaultValue={product?.sku}
                                    placeholder="Ejem: IPH-15-TI"
                                    className="h-10 bg-surface-secondary border border-border-primary/40 focus:border-border-strong/60 text-xs font-mono"
                                />
                            </div>

                            {/* Barcode Scanner */}
                            <BarcodeInput
                                defaultValue={product?.barcode}
                                onChange={(value) => setBarcode(value)}
                            />

                            {/* Shipping Days */}
                            <div className="space-y-1">
                                <LabelWithTooltip
                                    htmlFor="diasEnvio"
                                    label="Días de Despacho"
                                    tooltip="El número de días que toma el envío del producto."
                                />
                                <Input
                                    type="number"
                                    id="diasEnvio"
                                    name="diasEnvio"
                                    defaultValue={product?.diasEnvio ?? 1}
                                    className="h-10 bg-surface-secondary border border-border-primary/40 focus:border-border-strong/60 text-xs"
                                    min="1"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* 5. VARIANTES */}
                <section className="p-5 border border-border-primary/60 bg-surface-primary">
                    <ProductVariantsForm
                        product={product}
                        categoryAttributes={dynamicCategoryAttributes}
                    />
                </section>

                {/* 6. DETALLES TÉCNICOS Y RELACIONADOS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <SpecificationsSection initial={product?.especificaciones} />
                    <ComplementaryProductsSection initialItems={product?.complementarios || []} />
                </div>
            </div>

            {/* =================== COLUMNA LATERAL (1/4) =================== */}
            <aside className="space-y-4">
                <div className="sticky top-6 space-y-4">
                    <div className="p-4 border border-border-primary/60 bg-surface-primary">
                        <ProductSwitches product={product} allCollections={allCollections} />
                    </div>
                    <div className="p-4 border border-border-primary/60 bg-surface-primary">
                        <TagsInput initial={product?.tags || []} />
                    </div>
                    <ShippingDimensions product={product} />
                    <SEOProduct product={product} />
                </div>
            </aside>
        </div>
    );
}