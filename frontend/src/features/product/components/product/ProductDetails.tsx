// File: frontend/components/product/ProductDetails.tsx
"use client";

import { useState, useEffect, useMemo, useRef } from 'react';
import AddProductToCart from '@/features/product/components/product/AddProductToCart';
import ProductGallery from '@/features/product/components/product/ProductGallery';
import type { ProductWithCategory, Variant } from "@/features/product/schemas/product.schema";
import ShopNowButton from '@/features/product/components/product/ShopNowButton';
import ProductExpandableSections from '@/features/product/components/product/ProductExpandableSections';
import { cn, getDeliveryRange } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import PaymentMethods from '@/components/home/PaymentMethods';
import { useStoreSettings } from '@/features/store-settings/components/StoreSettingsProvider';
import { whatsappLink } from '@/features/store-settings/utils/store-settings.utils';
import ColorCircle from '@/components/shared/ColorCircle';
import Link from 'next/link';
import Image from 'next/image';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import ProductComplementary from '@/features/product/components/product/ProductComplementary';
import { GoLinkExternal } from "react-icons/go";
import { H1, H4, P, Small } from '@/components/ui/typography';
import type { DiscountResponse } from '@/features/discount/schemas/discount.schema';
import ProductAutomaticPromotionBanner from '@/features/product/components/product/ProductAutomaticPromotionBanner';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import SizeSelector from '@/features/product/components/product/SizeSelector';

type Props = {
  producto: ProductWithCategory;
  automaticDiscounts?: DiscountResponse[];
};

const MAX_VISIBLE_OPTIONS = 10;

export default function ProductDetails({ producto, automaticDiscounts = [] }: Props) {
  const storeSettings = useStoreSettings();
  const productWhatsappHref = whatsappLink(storeSettings, `Hola, tengo una consulta sobre el producto: ${producto.nombre}`);
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const searchParams = useSearchParams();
  const isFirstRender = useRef(true);

  const categoryAttributesMap = useMemo(() => {
    const map = new Map<string, string>();
    if (producto.categoria && typeof producto.categoria === 'object' && producto.categoria.attributeIds) {
      producto.categoria.attributeIds.forEach((attr) => {
        if (attr.icon && attr.icon.trim() !== '') {
          map.set(attr.key.toLowerCase().trim(), attr.icon.trim());
        }
      });
    }
    return map;
  }, [producto.categoria]);

  // Etiquetas de valor según la definición de la categoría (clave → texto para mostrar)
  const valueLabels = useMemo(() => {
    const map = new Map<string, string>();
    const defs = producto.categoria && typeof producto.categoria === "object" ? producto.categoria.attributeIds ?? [] : [];
    for (const def of defs) {
      for (const v of def.values) map.set(`${def.key}:${v.key}`, v.label);
    }
    return map;
  }, [producto.categoria]);

  const attributeLabels = useMemo(() => {
    const map = new Map<string, string>();
    const defs = producto.categoria && typeof producto.categoria === "object" ? producto.categoria.attributeIds ?? [] : [];
    for (const def of defs) map.set(def.key, def.label);
    return map;
  }, [producto.categoria]);

  const attributeDefs = useMemo(() => {
    const defs = producto.categoria && typeof producto.categoria === "object" ? producto.categoria.attributeIds ?? [] : [];
    return new Map(defs.map((def) => [def.key, def]));
  }, [producto.categoria]);

  const attrLabel = (key: string) => attributeLabels.get(key) ?? key.replace(/-/g, " ");
  const valueLabel = (key: string, value: string) => valueLabels.get(`${key}:${value}`) ?? value;

  // Destacados: solo los marcados como isFeatured y que tienen valor en `atributos`
  const featuredAttributes = useMemo(() => {
    const detalle = producto.atributosDetalle ?? {};
    const valores = producto.atributos ?? {};
    return Object.entries(detalle)
      .filter(([key, detail]) => Boolean(detail?.isFeatured) && Boolean(valores[key]))
      .map(([key]) => ({
        key,
        value: valueLabels.get(`${key}:${valores[key]}`) ?? valores[key],
        icon: categoryAttributesMap.get(key.toLowerCase().trim()) ?? null,
      }));
  }, [producto.atributosDetalle, producto.atributos, categoryAttributesMap, valueLabels]);

  const allAttributes = useMemo(() => {
    const attrs: Record<string, string[]> = {};
    producto.variants?.forEach(v => {
      Object.entries(v.atributos).forEach(([key, value]) => {
        if (!attrs[key]) attrs[key] = [];
        if (!attrs[key].includes(value)) attrs[key].push(value);
      });
    });
    return attrs;
  }, [producto.variants]);


  useEffect(() => {
    const initialAttrs: Record<string, string> = {};
    Object.keys(allAttributes).forEach(attr => {
      const val = searchParams.get(attr);
      if (val) initialAttrs[attr] = val;
    });

    setSelectedAttributes(initialAttrs);

    const matched = Object.keys(initialAttrs).length > 0
      ? producto.variants?.find(v =>
          Object.keys(initialAttrs).every(k => initialAttrs[k] === v.atributos[k])
        ) ?? null
      : null;

    setSelectedVariant(matched);
    isFirstRender.current = false;
  }, [allAttributes, searchParams, producto.variants]);

  const updateSelectedVariant = (attrKey: string, attrValue: string | null) => {
    const newAttributes = { ...selectedAttributes };
    if (attrValue === null || newAttributes[attrKey] === attrValue) {
      delete newAttributes[attrKey];
    } else {
      newAttributes[attrKey] = attrValue;
    }
    setSelectedAttributes(newAttributes);

    const matchedVariant = producto.variants?.find(v =>
      Object.keys(v.atributos).every(k => newAttributes[k] === v.atributos[k])
    ) ?? null;

    setSelectedVariant(matchedVariant);

    const params = new URLSearchParams();
    Object.entries(newAttributes).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });

    if (!isFirstRender.current) {
      window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
    }
  };

  const getAvailableValues = (attrKey: string): string[] => {
    const values = new Set<string>();
    producto.variants?.forEach(variant => {
      const matchesOtherAttrs = Object.entries(selectedAttributes)
        .every(([key, value]) => key === attrKey || variant.atributos[key] === value);
      if (matchesOtherAttrs) values.add(variant.atributos[attrKey]);
    });
    const order = attributeDefs.get(attrKey)?.values.map((v) => v.key) ?? [];
    return Array.from(values).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1 || ib !== -1) return ia === -1 ? 1 : -1;
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
    });
  };

  const variantImages = useMemo(() => {
    let images: string[] = [];

    if (selectedVariant?.imagenes && selectedVariant.imagenes.length > 0) {
      images = selectedVariant.imagenes;
    } else {
      const generalImages = producto.imagenes ?? [];
      const allVariantsImages = producto.variants?.flatMap(v => v.imagenes ?? []) ?? [];
      images = [...generalImages, ...allVariantsImages];
    }

    return Array.from(new Set(images.filter(img => img && img.trim() !== "")));
  }, [selectedVariant, producto.imagenes, producto.variants]);

  const precio = selectedVariant?.precio ?? producto.precio ?? 0;
  const precioComparativo = selectedVariant?.precioComparativo ?? producto.precioComparativo ?? null;
  const stock = !selectedVariant ? (producto.stock ?? 0) : (selectedVariant.stock ?? 0);
  const hasDiscount = precioComparativo !== null && precioComparativo > precio;
  const allAttributesSelected = Object.keys(allAttributes).every(key => selectedAttributes[key]);

  const colorAtributo = !producto.variants?.length && (producto.atributos?.color || producto.atributos?.Color || producto.atributos?.COLOR || null);
  const isFreeShipping = precio >= 49;

  const stockForOption = (attrKey: string, attrValue: string): number | undefined => {
    const matching = producto.variants?.filter(v =>
      v.atributos[attrKey] === attrValue &&
      Object.entries(selectedAttributes).every(([key, value]) => key === attrKey || v.atributos[key] === value)
    ) ?? [];
    if (matching.length === 0) return undefined;
    return matching.reduce((sum, v) => sum + (v.stock ?? 0), 0);
  };

  const isOptionOutOfStock = (attrKey: string, attrValue: string) => {
    const variant = producto.variants?.find(v =>
      v.atributos[attrKey] === attrValue &&
      Object.entries(selectedAttributes).every(([key, value]) => key === attrKey || v.atributos[key] === value)
    );
    return variant?.stock === 0;
  };

  return (
    <article className="mx-auto grid w-full min-w-0 grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
      {/* ── 1. CARRUSEL DE IMÁGENES ── */}
      <div className="w-full min-w-0 lg:col-span-7">
        <ProductGallery images={variantImages} alt={producto.nombre} />
      </div>

      {/* ── 2. PANEL DE CONVERSIÓN Y COMPRA ── */}
      <section className="w-full min-w-0 space-y-8 self-start lg:sticky lg:top-28 lg:col-span-5 xl:col-span-4 xl:col-start-9">
        <header className="space-y-2">
          {producto.brand && (
            <Link
              href={`/catalogo/${producto.brand.slug}`}
              prefetch={false}
              className="block text-2xl font-semibold tracking-tight text-text-primary hover:underline"
            >
              {producto.brand.nombre}
            </Link>
          )}

          <H1 className="text-base font-normal leading-snug text-text-secondary sm:text-lg">
            {producto.nombre}
          </H1>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-2">
            {hasDiscount ? (
              <>
                <span className="text-lg text-text-tertiary line-through">S/ {precioComparativo!.toFixed(2)}</span>
                <span className="text-lg font-medium text-price-sale">S/ {precio.toFixed(2)}</span>
                <span className="text-sm text-price-sale">
                  -{Math.round(((precioComparativo! - precio) / precioComparativo!) * 100)}%
                </span>
              </>
            ) : (
              <span className="text-lg text-text-primary">S/ {precio.toFixed(2)}</span>
            )}
          </div>
          <p className="text-xs text-text-tertiary">Impuestos incluidos.</p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-text-tertiary">
            {stock === 0 && <span className="font-medium text-text-primary">Agotado</span>}
            {producto.line && typeof producto.line === 'object' && (
              <Link href={`/catalogo/${producto.line.slug}`} prefetch={false} className="hover:text-text-primary hover:underline">
                {producto.line.nombre}
              </Link>
            )}
            {(selectedVariant?.sku || producto.sku) && <span>Ref. {selectedVariant?.sku || producto.sku}</span>}
          </div>
        </header>

        <ProductAutomaticPromotionBanner discounts={automaticDiscounts} />

        {/* Atributos Destacados */}
        {featuredAttributes.length > 0 && (
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border-primary py-5 sm:grid-cols-3">
            {featuredAttributes.map((attr) => {
              const valueLower = String(attr.value).toLowerCase().trim();
              const isCheckAttribute = ["si", "sí", "true", "aplica", "incluido", "yes"].includes(valueLower);

              return (
                <div
                  key={attr.key}
                  // Modificamos a items-start y gap-2.5 para multilínea correcta
                  className="flex min-w-0 items-start gap-2.5"
                >
                  {attr.icon && (
                    <Image
                      src={attr.icon}
                      alt={attr.key}
                      width={40} // Aumentado a 40px
                      height={40} // Aumentado a 40px
                      className="size-10 shrink-0 object-contain pt-0.5" // size-10 con ligero pt para alinear
                      unoptimized
                    />
                  )}
                  <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
                    {/* Quitamos truncate y agregamos break-words y leading-tight */}
                    <Small className="break-words text-[10px] font-semibold uppercase leading-tight text-text-tertiary">
                      {attr.key}
                    </Small>
                    {!isCheckAttribute && (
                      <P className="break-words text-xs font-medium leading-tight text-text-primary">
                        {attr.value}
                      </P>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Selección de Atributos y Variantes */}
        <div className="space-y-6">
          {!producto.variants?.length && colorAtributo && (
            <div className="flex items-center gap-2">
              <Small className="text-sm font-medium text-text-primary">Color</Small>
              <div className="flex items-center gap-1.5">
                {(Array.isArray(colorAtributo) ? colorAtributo : [colorAtributo]).map((c) => (
                  <ColorCircle key={c} color={c} size={14} />
                ))}
                <span className="text-sm text-text-secondary">
                  {(Array.isArray(colorAtributo) ? colorAtributo : [colorAtributo]).map((c) => valueLabel("color", c)).join(", ")}
                </span>
              </div>
            </div>
          )}

          {Object.entries(allAttributes).map(([key]) => {
            const availableValues = getAvailableValues(key);
            const isColor = key.toLowerCase() === "color";
            const useDropdown = !isColor && availableValues.length > MAX_VISIBLE_OPTIONS;
            const def = attributeDefs.get(key);

            if (def?.type === "size") {
              return (
                <SizeSelector
                  key={key}
                  label={attrLabel(key)}
                  values={availableValues}
                  selected={selectedAttributes[key]}
                  guide={def.sizeGuide}
                  valueLabel={(v) => valueLabel(key, v)}
                  stockFor={(v) => stockForOption(key, v)}
                  onSelect={(v) => updateSelectedVariant(key, v)}
                />
              );
            }

            return (
              <fieldset key={key} className="space-y-2">
                <legend>
                  <H4 className="text-sm font-medium capitalize text-text-primary">
                    {attrLabel(key)}
                    {selectedAttributes[key] && (
                      <span className="font-normal text-text-secondary">: {valueLabel(key, selectedAttributes[key])}</span>
                    )}
                  </H4>
                </legend>

                {isColor ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {availableValues.map((val) => {
                      const outOfStock = isOptionOutOfStock(key, val);
                      const selected = selectedAttributes[key] === val;
                      const variantForValue = producto.variants?.find(v => v.atributos[key] === val);

                      return (
                        <button
                          type="button"
                          key={val}
                          onClick={() => !outOfStock && updateSelectedVariant(key, val)}
                          disabled={outOfStock}
                          className={cn(
                            "relative flex w-full items-center gap-2 rounded-radius-md border p-2 text-xs font-medium transition-all duration-fast outline-none",
                            selected
                              ? "border-text-primary bg-text-primary text-text-inverse"
                              : "border-border-primary/80 bg-surface-secondary/40 text-text-secondary hover:border-border-strong hover:bg-surface-secondary hover:text-text-primary",
                            outOfStock && "cursor-not-allowed bg-surface-secondary/20 text-text-disabled opacity-40 hover:border-border-primary/80"
                          )}
                        >
                          <div className="relative flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-radius-full border border-border-primary/60 bg-surface-primary">
                            {variantForValue?.imagenes?.[0] ? (
                              <Image
                                src={variantForValue.imagenes[0]}
                                alt={val}
                                fill
                                className="object-cover"
                                unoptimized
                              />
                            ) : (
                              <ColorCircle color={val} size={14} />
                            )}
                          </div>
                          <span className={cn("truncate", outOfStock && "line-through")}>
                            {valueLabel(key, val)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : useDropdown ? (
                  <Select
                    value={selectedAttributes[key] || ""}
                    onValueChange={(val) => updateSelectedVariant(key, val)}
                  >
                    <SelectTrigger className="h-9 w-full rounded-radius-md border-border-primary/80 bg-surface-primary text-xs text-text-primary">
                      <SelectValue placeholder={`Seleccionar ${key}`} />
                    </SelectTrigger>
                    <SelectContent className="border-border-primary bg-surface-primary ">
                      {availableValues.map((val) => {
                        const outOfStock = isOptionOutOfStock(key, val);
                        return (
                          <SelectItem
                            key={val}
                            value={val}
                            disabled={outOfStock}
                            className={cn(
                              "cursor-pointer text-xs text-text-secondary focus:bg-surface-secondary focus:text-text-primary",
                              outOfStock && "cursor-not-allowed text-text-disabled line-through opacity-40"
                            )}
                          >
                            {valueLabel(key, val)}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {availableValues.map((val) => {
                      const outOfStock = isOptionOutOfStock(key, val);
                      const selected = selectedAttributes[key] === val;
                      return (
                        <button
                          type="button"
                          key={val}
                          onClick={() => !outOfStock && updateSelectedVariant(key, val)}
                          disabled={outOfStock}
                          aria-pressed={selected}
                          className={cn(
                            "h-11 min-w-12 rounded-lg border px-3 text-sm transition-colors duration-fast outline-none focus-visible:ring-1 focus-visible:ring-text-primary",
                            selected
                              ? "border-text-primary bg-text-primary text-text-inverse"
                              : "border-border-primary bg-surface-primary text-text-primary hover:border-text-primary",
                            outOfStock && "cursor-not-allowed text-text-disabled hover:border-border-primary"
                          )}
                        >
                          <span className={cn(outOfStock && "line-through")}>{valueLabel(key, val)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </fieldset>
            );
          })}
        </div>

        {/* Botones de Acción */}
        <div className="flex flex-col gap-3">
          <div className="hidden md:block">
            <AddProductToCart
              product={producto}
              variant={selectedVariant ?? undefined}
            />
          </div>
          <div>
            <ShopNowButton
              disabled={((producto.variants?.length ?? 0) > 0 && (!allAttributesSelected || !selectedVariant)) || stock <= 0}
              product={producto}
              variant={selectedVariant ?? undefined}
            />
          </div>
        </div>

        {/* Envío, garantía y pagos: acordeón, sin cajas ni texto fijo */}
        <Accordion type="multiple" defaultValue={["envio"]} className="border-t border-border-primary">
          <AccordionItem value="envio" className="border-b border-border-primary">
            <AccordionTrigger className="py-4 hover:no-underline">
              <span className="text-sm font-medium text-text-primary">Envío y devoluciones</span>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 pb-5 text-sm text-text-secondary">
              <p>
                {isFreeShipping ? <span className="font-medium text-text-primary">Envío gratis</span> : "Envío estándar"}
                {" · "}
                {getDeliveryRange(producto.diasEnvio || 1)}
              </p>
              {storeSettings.content.product.warrantyText && (
                <p className="flex flex-wrap items-center gap-x-2">
                  <span>Garantía:</span>
                  <span className="font-medium text-text-primary">{storeSettings.content.product.warrantyText}</span>
                  {storeSettings.content.product.warrantyLink && (
                    <a
                      href={storeSettings.content.product.warrantyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-text-primary"
                    >
                      Ver condiciones <GoLinkExternal className="size-3" />
                    </a>
                  )}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span>Pagos:</span>
                <PaymentMethods />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {productWhatsappHref && (
          <a
            href={productWhatsappHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm text-text-secondary underline underline-offset-4 hover:text-text-primary"
          >
            ¿Dudas sobre el producto? Escríbenos por WhatsApp
          </a>
        )}

        <ProductExpandableSections producto={producto} />

        <ProductComplementary complementarios={producto.complementarios} />
      </section>

      {/* Barra fija de compra móvil */}
      <div className="fixed inset-x-0 bottom-0 z-sticky border-t border-border-primary/80 bg-surface-primary/95 p-3 backdrop-blur-md pb-safe md:hidden">
        <AddProductToCart
          product={producto}
          variant={allAttributesSelected ? selectedVariant ?? undefined : undefined}
        />
      </div>
    </article>
  );
}