"use client";

import { useState } from "react";
import type { KeyboardEvent, ClipboardEvent, ChangeEvent } from "react";
import { Label } from "@/components/ui/label";
import { Trash2, SlidersHorizontal, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type SpecItem = { key: string; value: string };

type Props = {
    initial?: SpecItem[];
};

export default function SpecificationsSection({ initial = [] }: Props) {
    const [items, setItems] = useState<SpecItem[]>(
        initial.length ? initial : [{ key: "", value: "" }]
    );

    const jsonString = JSON.stringify(items.filter((item) => item.key.trim() !== ""));

    const updateItem = (idx: number, field: "key" | "value", value: string) => {
        const newItems = [...items];
        newItems[idx] = { ...newItems[idx], [field]: value };
        setItems(newItems);
    };

    const addRow = (atIndex?: number) => {
        const newItems = [...items];
        const newRow = { key: "", value: "" };
        if (atIndex !== undefined) newItems.splice(atIndex + 1, 0, newRow);
        else newItems.push(newRow);
        setItems(newItems);
    };

    const removeRow = (idx: number) => setItems(items.filter((_, i) => i !== idx));

    const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData("text");
        const lines = pasteData.split("\n").filter((line) => line.trim() !== "");

        const newItems: SpecItem[] = lines
            .map((line) => {
                let key = "";
                let value = "";

                if (line.includes("|")) {
                    const parts = line.split("|").map((p) => p.trim()).filter(Boolean);
                    if (parts.length >= 2) {
                        key = parts[0];
                        value = parts[1];
                    }
                } else if (line.includes("\t")) {
                    const parts = line.split("\t");
                    if (parts.length >= 2) {
                        key = parts[0].trim();
                        value = parts[1].trim();
                    }
                } else if (line.includes(":")) {
                    const [k, ...v] = line.split(":");
                    key = k.trim();
                    value = v.join(":").trim();
                }

                if (key.toLowerCase() === "característica" && value.toLowerCase() === "especificación")
                    return null;

                return { key, value };
            })
            .filter((item): item is SpecItem => item !== null && item.key.trim() !== "");

        if (newItems.length > 0) setItems([...items, ...newItems]);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === "Enter") {
            e.preventDefault();
            addRow(index);
        }
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>, idx: number, field: "key" | "value") => {
        const value = e.target.value;

        if (field === "key" && value.includes(":")) {
            const [k, ...v] = value.split(":");
            const key = k.trim();
            const val = v.join(":").trim();
            const newItems = [...items];
            newItems[idx] = { key, value: val };
            setItems(newItems);
        } else {
            updateItem(idx, field, value);
        }
    };

    return (
        <div className="p-5 border border-border-primary/60 bg-surface-primary rounded-sm space-y-4 w-full">
            <div className="flex items-center gap-2 border-b border-border-primary/40 pb-3">
                <SlidersHorizontal className="w-3.5 h-3.5 text-text-tertiary/80" />
                <Label className="text-[11px] font-bold uppercase tracking-wider text-text-primary">Especificaciones Técnicas</Label>
            </div>

            <div className="space-y-2">
                {items.map((item, i) => (
                    <div key={i} className="flex gap-2 items-center group">
                        <Input
                            placeholder="Característica (Ej: Pantalla)"
                            className="h-9 text-xs font-bold bg-surface-secondary border-border-primary/40 focus:border-border-strong/60 rounded-sm"
                            value={item.key}
                            onChange={(e) => handleChange(e, i, "key")}
                            onPaste={handlePaste}
                            onKeyDown={(e) => handleKeyDown(e, i)}
                        />
                        <Input
                            placeholder="Detalle (Ej: 6.7 pulgadas)"
                            className="h-9 text-xs font-medium bg-surface-secondary border-border-primary/40 focus:border-border-strong/60 rounded-sm"
                            value={item.value}
                            onChange={(e) => handleChange(e, i, "value")}
                            onKeyDown={(e) => handleKeyDown(e, i)}
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeRow(i)}
                            className="h-9 w-9 shrink-0 text-text-tertiary/50 hover:text-status-error transition-colors"
                        >
                            <Trash2 size={14} />
                        </Button>
                    </div>
                ))}
            </div>

            <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full h-9 text-xs font-bold uppercase border-dashed border-border-primary/80 hover:bg-surface-secondary/60 rounded-sm"
                onClick={() => addRow()}
            >
                <Plus size={14} className="mr-2" /> Agregar fila
            </Button>

            <input type="hidden" name="especificaciones" value={jsonString} />
        </div>
    );
}