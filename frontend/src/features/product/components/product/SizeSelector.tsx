"use client";
// File: frontend/src/features/product/components/product/SizeSelector.tsx
// Selector de tallas de la ficha de producto (atributos de tipo "size") con guía de tallas.

import { useMemo, useState } from "react";
import { Ruler } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SizeGuide } from "@/features/attribute/schemas/attribute.schema";
import { cn } from "@/lib/utils";

const LOW_STOCK = 3;
const CM_PER_INCH = 2.54;

/** Columnas de medidas (no de equivalencias): llevan la unidad entre paréntesis. */
const isMeasureColumn = (name: string) => /\((cm|mm|in)\)/i.test(name);
const isCmColumn = (name: string) => /\(cm\)/i.test(name);

/** "80-84" en cm → "31.5-33.1" en pulgadas. Respeta textos que no son números. */
function cmToInches(cell: string) {
    return cell.replace(/\d+(?:[.,]\d+)?/g, (n) => (Number(n.replace(",", ".")) / CM_PER_INCH).toFixed(1));
}

interface SizeSelectorProps {
    label: string;
    values: string[];
    selected?: string;
    guide?: SizeGuide | null;
    valueLabel: (value: string) => string;
    stockFor: (value: string) => number | undefined;
    onSelect: (value: string) => void;
}

export default function SizeSelector({ label, values, selected, guide, valueLabel, stockFor, onSelect }: SizeSelectorProps) {
    const [guideOpen, setGuideOpen] = useState(false);
    const hasGuide = Boolean(guide && guide.columns.length > 0 && guide.rows.length > 0);

    const selectedStock = selected ? stockFor(selected) : undefined;
    const selectedRow = selected ? guide?.rows.find((r) => r.value === selected) : undefined;

    // Equivalencias de la talla elegida ("EU 38 · UK 10 · US 6"), sin columnas de medidas.
    const equivalences = useMemo(() => {
        if (!guide || !selectedRow) return "";
        return guide.columns
            .map((col, i) => ({ col, cell: selectedRow.cells[i] }))
            .filter(({ col, cell }) => cell && !isMeasureColumn(col) && cell.toLowerCase() !== valueLabel(selected!).toLowerCase())
            .slice(0, 4)
            .map(({ col, cell }) => `${col} ${cell}`)
            .join(" · ");
    }, [guide, selectedRow, selected, valueLabel]);

    return (
        <fieldset className="space-y-3">
            <div className="flex items-baseline justify-between gap-3">
                <legend className="text-sm font-medium text-text-primary">
                    {label}
                    {selected && <span className="font-normal text-text-secondary">: {valueLabel(selected)}</span>}
                </legend>
                {hasGuide && (
                    <button
                        type="button"
                        onClick={() => setGuideOpen(true)}
                        className="inline-flex shrink-0 items-center gap-1.5 text-sm text-text-primary underline underline-offset-4 hover:opacity-70"
                    >
                        <Ruler className="size-4" strokeWidth={1.6} />
                        Guía de tallas
                    </button>
                )}
            </div>

            <div className="grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-2" role="radiogroup" aria-label={label}>
                {values.map((value) => {
                    const stock = stockFor(value);
                    const soldOut = stock === 0;
                    const isSelected = selected === value;
                    return (
                        <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            aria-label={`${valueLabel(value)}${soldOut ? " (agotada)" : ""}`}
                            disabled={soldOut}
                            onClick={() => onSelect(value)}
                            className={cn(
                                "relative flex h-11 items-center justify-center rounded-lg border text-sm transition-colors duration-fast focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-text-primary",
                                isSelected
                                    ? "border-text-primary bg-text-primary text-text-inverse"
                                    : "border-border-primary bg-surface-primary text-text-primary hover:border-text-primary",
                                soldOut && "cursor-not-allowed text-text-disabled line-through hover:border-border-primary",
                            )}
                        >
                            {valueLabel(value)}
                            {!soldOut && stock !== undefined && stock <= LOW_STOCK && !isSelected && (
                                <span className="absolute right-1 top-1 size-1.5 rounded-full bg-price-sale" aria-hidden="true" />
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="min-h-5 space-y-0.5 text-xs">
                {!selected && <p className="text-text-tertiary">Selecciona tu talla.</p>}
                {selected && equivalences && <p className="text-text-secondary">Equivale a {equivalences}</p>}
                {selected && selectedStock !== undefined && selectedStock > 0 && selectedStock <= LOW_STOCK && (
                    <p className="font-medium text-price-sale">
                        {selectedStock === 1 ? "¡Solo queda 1 unidad!" : `Solo quedan ${selectedStock} unidades`}
                    </p>
                )}
            </div>

            {hasGuide && (
                <SizeGuideSheet
                    open={guideOpen}
                    onOpenChange={setGuideOpen}
                    title={label}
                    guide={guide!}
                    selected={selected}
                    valueLabel={valueLabel}
                />
            )}
        </fieldset>
    );
}

function SizeGuideSheet({
    open,
    onOpenChange,
    title,
    guide,
    selected,
    valueLabel,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    guide: SizeGuide;
    selected?: string;
    valueLabel: (value: string) => string;
}) {
    const [unit, setUnit] = useState<"cm" | "in">("cm");
    const hasCm = guide.columns.some(isCmColumn);
    const steps = (guide.howToMeasure ?? "").split("\n").map((s) => s.trim()).filter(Boolean);

    const header = (col: string) => (unit === "in" && isCmColumn(col) ? col.replace(/\(cm\)/i, "(in)") : col);
    const cell = (col: string, value: string) => (unit === "in" && isCmColumn(col) ? cmToInches(value) : value);

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-xl">
                <SheetHeader className="border-b border-border-primary px-6 py-5 text-left">
                    <SheetTitle className="text-lg font-semibold">Guía de tallas</SheetTitle>
                    <SheetDescription>{title}: equivalencias entre regiones y medidas.</SheetDescription>
                </SheetHeader>

                <Tabs defaultValue="table" className="flex min-h-0 flex-1 flex-col">
                    <TabsList className="mx-6 mt-4 grid w-auto grid-cols-2">
                        <TabsTrigger value="table">Tabla de tallas</TabsTrigger>
                        <TabsTrigger value="measure" disabled={steps.length === 0}>Cómo medirse</TabsTrigger>
                    </TabsList>

                    <TabsContent value="table" className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                        {hasCm && (
                            <div className="mb-4 flex items-center justify-end gap-1 text-xs" role="group" aria-label="Unidad de medida">
                                {(["cm", "in"] as const).map((u) => (
                                    <button
                                        key={u}
                                        type="button"
                                        onClick={() => setUnit(u)}
                                        aria-pressed={unit === u}
                                        className={cn(
                                            "h-8 rounded-md border px-3",
                                            unit === u ? "border-text-primary bg-text-primary text-text-inverse" : "border-border-primary text-text-primary",
                                        )}
                                    >
                                        {u === "cm" ? "cm" : "pulgadas"}
                                    </button>
                                ))}
                            </div>
                        )}
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-max border-collapse text-sm">
                                <thead>
                                    <tr className="border-b border-text-primary text-left">
                                        <th scope="col" className="py-2.5 pr-4 font-semibold text-text-primary">Talla</th>
                                        {guide.columns.map((col) => (
                                            <th key={col} scope="col" className="py-2.5 pr-4 font-semibold text-text-primary">{header(col)}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {guide.rows.map((row) => {
                                        const isSelected = row.value === selected;
                                        return (
                                            <tr
                                                key={row.value}
                                                aria-current={isSelected ? "true" : undefined}
                                                className={cn("border-b border-border-primary", isSelected && "bg-surface-secondary font-medium")}
                                            >
                                                <th scope="row" className="py-2.5 pr-4 text-left font-medium text-text-primary">{valueLabel(row.value)}</th>
                                                {guide.columns.map((col, i) => (
                                                    <td key={col} className="py-2.5 pr-4 text-text-secondary">{cell(col, row.cells[i] ?? "") || "—"}</td>
                                                ))}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <p className="mt-4 text-xs text-text-tertiary">Las medidas son orientativas y pueden variar ligeramente según el diseño.</p>
                    </TabsContent>

                    <TabsContent value="measure" className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                        <ol className="space-y-4">
                            {steps.map((step, i) => (
                                <li key={i} className="flex gap-3 text-sm leading-relaxed text-text-secondary">
                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-text-primary text-xs font-medium text-text-primary">
                                        {i + 1}
                                    </span>
                                    {step}
                                </li>
                            ))}
                        </ol>
                    </TabsContent>
                </Tabs>
            </SheetContent>
        </Sheet>
    );
}
