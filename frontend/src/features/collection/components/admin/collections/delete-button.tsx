// File: frontend/components/admin/collections/delete-button.tsx

"use client";

import { useState, useTransition } from "react";
import { deleteCollectionAction } from "@/features/collection/actions/collection-action";
import { CollectionType } from "@/features/collection/schemas/collection.schema";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Props {
    id: string;
    slug: string;
    type?: CollectionType;
}

export default function DeleteCollectionButton({ id, slug, type }: Props) {
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    const handleConfirm = () => {
        startTransition(async () => {
            const res = await deleteCollectionAction(id, slug, type);
            if (res.success) setOpen(false);
        });
    };

    return (
        <>
            <Button
                variant="ghost"
                size="sm"
                className="text-xs h-8 text-status-error hover:text-status-error hover:bg-status-error/10"
                onClick={() => setOpen(true)}
                disabled={isPending}
            >
                Eliminar
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-sm bg-surface-primary border border-border-primary rounded-sm shadow-xs outline-none">
                    <DialogHeader>
                        <DialogTitle className="text-xs font-bold uppercase tracking-widest text-text-primary">
                            ¿Eliminar colección?
                        </DialogTitle>
                        <DialogDescription className="text-xs text-text-tertiary pt-1">
                            La colección{" "}
                            <span className="font-bold text-text-primary font-mono">{slug}</span>{" "}
                            será desactivada y dejará de ser visible en el sitio. Puedes reactivarla editándola.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-xs"
                            onClick={() => setOpen(false)}
                            disabled={isPending}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            className="text-xs font-bold bg-status-error hover:bg-status-error/90 text-white"
                            onClick={handleConfirm}
                            disabled={isPending}
                        >
                            {isPending ? "Eliminando..." : "Sí, eliminar"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}