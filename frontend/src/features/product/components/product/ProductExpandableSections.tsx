// File: frontend/components/product/ProductExpandableSections.tsx
"use client";

import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
    AccordionContent,
} from "@/components/ui/accordion";
import type { ProductWithCategory } from "@/features/product/schemas/product.schema";
import { H3 } from "@/components/ui/typography";

type Props = {
    producto: ProductWithCategory;
};

/** La descripción es texto plano. Los productos antiguos pueden tener HTML guardado: se limpia al mostrarlo. */
function toPlainText(raw: string): string {
    return raw
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/[ \t]+/g, " ")
        .replace(/\s*\n\s*/g, "\n")
        .trim();
}

export default function ProductExpandableSections({ producto }: Props) {
    const descripcion = toPlainText(producto.descripcion ?? "");
    const specsArray = producto.especificaciones ?? [];

    const hasDescripcion = descripcion.length > 0;
    const hasSpecs = specsArray.length > 0;

    if (!hasDescripcion && !hasSpecs) return null;

    return (
        <Accordion type="multiple" className="w-full divide-y divide-border-primary/70 border-b border-border-primary/70">
            {/* DESCRIPCIÓN */}
            {hasDescripcion && (
                <AccordionItem value="descripcion" className="border-none">
                    <AccordionTrigger className="py-3.5 outline-none hover:no-underline">
                        <H3 className="text-sm font-semibold tracking-tight text-text-primary">
                            Información del producto
                        </H3>
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 pt-1">
                        <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">{descripcion}</p>
                    </AccordionContent>
                </AccordionItem>
            )}

            {/* ESPECIFICACIONES TÉCNICAS */}
            {hasSpecs && (
                <AccordionItem value="specs" className="border-none">
                    <AccordionTrigger className="py-3.5 outline-none hover:no-underline">
                        <H3 className="text-sm font-semibold tracking-tight text-text-primary">
                            Especificaciones técnicas
                        </H3>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-3 pb-5 pt-1">
                        {specsArray.length > 0 && (
                            <div className="w-full overflow-hidden rounded-radius-md border border-border-primary/80 bg-surface-primary">
                                <table className="w-full border-collapse text-left">
                                    <tbody className="divide-y divide-border-primary/70">
                                        {specsArray.map((spec) => (
                                            <tr key={spec.key} className="transition-colors duration-fast hover:bg-surface-secondary/40">
                                                <td className="w-[38%] border-r border-border-primary/70 bg-surface-secondary/40 px-3 py-2 text-xs font-medium text-text-secondary select-none">
                                                    {spec.key}
                                                </td>
                                                <td className="px-3 py-2 text-xs font-normal text-text-primary break-words">
                                                    {spec.value}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                    </AccordionContent>
                </AccordionItem>
            )}
        </Accordion>
    );
}