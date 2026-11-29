"use client";

// File: frontend/src/features/product/components/admin/products/list/ProductsCsvActions.tsx
// Exportar e importar productos en CSV (se abre bien en Excel). Importar revisa el archivo primero.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Download, Upload, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

interface ImportReport {
    dryRun: boolean;
    filas: number;
    productos: number;
    creados: number;
    actualizados: number;
    errores: { fila: number; producto: string; mensaje: string }[];
    aplicado: boolean;
    message?: string;
}

export function ExportProductsButton() {
    return (
        <Button variant="outline" asChild>
            <a href="/api/admin/products/export" download>
                <Download className="size-4" />
                Exportar CSV
            </a>
        </Button>
    );
}

export function ImportProductsButton() {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [report, setReport] = useState<ImportReport | null>(null);
    const [busy, setBusy] = useState(false);

    const reset = () => {
        setFile(null);
        setReport(null);
    };

    const send = async (dryRun: boolean) => {
        if (!file) return;
        setBusy(true);
        try {
            const text = await file.text();
            const res = await fetch(`/api/admin/products/import?dryRun=${dryRun}`, {
                method: "POST",
                headers: { "Content-Type": "text/csv" },
                body: text,
            });
            const data = (await res.json()) as ImportReport & { message?: string };
            if (!res.ok) {
                toast.error(data.message ?? "No se pudo importar el archivo");
                return;
            }
            setReport(data);
            if (!dryRun) {
                if (data.aplicado) {
                    toast.success(`Importación lista: ${data.creados} nuevos, ${data.actualizados} actualizados`);
                    setOpen(false);
                    reset();
                    router.refresh();
                } else {
                    toast.error("Algunos productos no se pudieron guardar. Revisa la lista de errores.");
                }
            }
        } catch {
            toast.error("Error de conexión al importar");
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(v) => {
                setOpen(v);
                if (!v) reset();
            }}
        >
            <DialogTrigger asChild>
                <Button variant="outline">
                    <Upload className="size-4" />
                    Importar CSV
                </Button>
            </DialogTrigger>

            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Importar productos</DialogTitle>
                    <DialogDescription>
                        Sube un CSV exportado desde aquí (o con las mismas columnas). Primero se revisa el archivo; nada se guarda hasta que confirmes.
                        Las categorías y marcas se escriben por su slug. Si la columna <code>id</code> tiene un id existente, ese producto se actualiza.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <input
                        type="file"
                        accept=".csv,text/csv"
                        onChange={(e) => {
                            setFile(e.target.files?.[0] ?? null);
                            setReport(null);
                        }}
                        className="block w-full text-sm text-text-secondary file:mr-3 file:rounded-md file:border file:border-border-primary file:bg-surface-secondary file:px-3 file:py-1.5 file:text-sm file:text-text-primary"
                    />

                    {report && (
                        <div className="space-y-3 rounded-md border border-border-primary p-4 text-sm">
                            <p className="text-text-secondary">
                                {report.filas} filas · {report.productos} productos · {report.creados} nuevos · {report.actualizados} a actualizar
                            </p>

                            {report.errores.length === 0 ? (
                                <p className="flex items-center gap-2 text-status-success-text">
                                    <CheckCircle2 className="size-4" /> El archivo es válido.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    <p className="flex items-center gap-2 font-medium text-status-error">
                                        <AlertCircle className="size-4" /> {report.errores.length} error(es). No se importará nada hasta corregirlos.
                                    </p>
                                    <ul className="max-h-48 space-y-1 overflow-y-auto text-xs text-text-secondary">
                                        {report.errores.map((e, i) => (
                                            <li key={i}>
                                                Fila {e.fila} · <strong>{e.producto}</strong>: {e.mensaje}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <DialogFooter>
                    {!report || report.errores.length > 0 ? (
                        <Button onClick={() => send(true)} disabled={!file || busy}>
                            {busy ? "Revisando…" : "Revisar archivo"}
                        </Button>
                    ) : (
                        <Button onClick={() => send(false)} disabled={busy}>
                            {busy ? "Importando…" : `Importar ${report.productos} productos`}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
