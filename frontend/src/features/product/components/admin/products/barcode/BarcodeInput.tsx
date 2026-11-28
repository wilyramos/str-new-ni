"use client";

// Campo de código de barras con botón para escanear con la cámara.
// - variant="field": campo de formulario con etiqueta (por defecto).
// - variant="compact": filtro compacto para tablas.
// Es controlado si recibe `value`; si no, mantiene su propio estado (usa `defaultValue`).

import { useState } from "react";
import { Camera } from "lucide-react";
import { Input } from "@/components/ui/input";
import { LabelWithTooltip } from "@/components/shared/LabelWithTooltip";
import BarcodeScanner from "@/features/product/components/admin/products/barcode/BarcodeScanner";

interface BarcodeInputProps {
    variant?: "field" | "compact";
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
}

export default function BarcodeInput({
    variant = "field",
    value,
    defaultValue = "",
    onChange,
}: BarcodeInputProps) {
    const [internalValue, setInternalValue] = useState(defaultValue);
    const [isScannerOpen, setIsScannerOpen] = useState(false);

    const currentValue = value ?? internalValue;

    const handleChange = (newValue: string) => {
        if (value === undefined) setInternalValue(newValue);
        onChange?.(newValue);
    };

    const handleScanComplete = (scannedCode: string) => {
        handleChange(scannedCode);
        setIsScannerOpen(false);
    };

    const scanner = (
        <BarcodeScanner
            isOpen={isScannerOpen}
            onClose={() => setIsScannerOpen(false)}
            onBarcodeDetected={handleScanComplete}
        />
    );

    if (variant === "compact") {
        return (
            <>
                <div className="relative flex items-center w-[160px]">
                    <Input
                        placeholder="Código de barras…"
                        value={currentValue}
                        onChange={(e) => handleChange(e.target.value)}
                        className="h-8 text-[13px] font-mono pr-8 w-full"
                    />
                    <button
                        type="button"
                        onClick={() => setIsScannerOpen(true)}
                        className="absolute right-2 text-brand-accent hover:text-brand-accent/80 transition-colors cursor-pointer"
                        title="Escanear con cámara"
                    >
                        <Camera className="w-4 h-4" />
                    </button>
                </div>
                {scanner}
            </>
        );
    }

    return (
        <>
            <div className="space-y-1">
                <LabelWithTooltip
                    htmlFor="barcode"
                    label="Código de Barras"
                    tooltip="El código de barras del producto. Puedes escribirlo manualmente o escanearlo con la cámara."
                />

                <div className="flex gap-2">
                    <Input
                        id="barcode"
                        name="barcode"
                        value={currentValue}
                        onChange={(e) => handleChange(e.target.value)}
                        placeholder="Ej: 7501234567890"
                        className="h-10 bg-surface-secondary border border-border-primary/40 focus:border-border-strong/60 text-xs font-mono flex-1"
                    />

                    <button
                        type="button"
                        onClick={() => setIsScannerOpen(true)}
                        className="h-10 px-3 bg-brand-accent/10 hover:bg-brand-accent/20 border border-brand-accent/30 rounded transition-colors flex items-center gap-2"
                        title="Escanear código de barras con cámara"
                        aria-label="Escanear código de barras"
                    >
                        <Camera className="w-4 h-4 text-brand-accent" />
                    </button>
                </div>
            </div>

            {scanner}
        </>
    );
}
