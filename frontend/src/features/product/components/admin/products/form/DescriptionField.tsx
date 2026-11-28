"use client";

// File: frontend/src/features/product/components/admin/products/form/DescriptionField.tsx
// Descripción breve en texto plano (sin editor): se muestra tal cual en la ficha del producto.

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const DESCRIPTION_MAX = 300;

export default function DescriptionField({ initial }: { initial: string }) {
    const [value, setValue] = useState(initial);

    return (
        <div className="space-y-2">
            <Label htmlFor="descripcion" className="text-[11px] font-bold uppercase tracking-wider text-text-primary">
                Descripción
            </Label>
            <Textarea
                id="descripcion"
                name="descripcion"
                value={value}
                maxLength={DESCRIPTION_MAX}
                rows={4}
                placeholder="Ej.: Vestido midi de gasa con estampado floral. Corte cruzado y falda con vuelo."
                onChange={(e) => setValue(e.target.value)}
            />
            <div className="flex items-center justify-between text-xs text-text-tertiary">
                <span>Una o dos frases. Sin formato: se muestra tal cual en la ficha.</span>
                <span className="tabular-nums">
                    {value.length}/{DESCRIPTION_MAX}
                </span>
            </div>
        </div>
    );
}
