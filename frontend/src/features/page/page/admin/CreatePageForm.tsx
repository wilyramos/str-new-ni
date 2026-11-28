// File: frontend/src/modules/page/admin/components/CreatePageForm.tsx
"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createPageAction } from "@/features/page/page/page.actions";
import PageForm from "@/features/page/page/admin/PageForm";

export default function CreatePageForm({ prefill }: { prefill?: { title: string; slug: string } }) {
    const router = useRouter();

    const [state, dispatch, isPending] = useActionState(createPageAction, {
        success: false,
        message: null,
        errors: {},
    });

    useEffect(() => {
        if (state.success) {
            toast.success(state.message || "Página guardada exitosamente");
            router.push("/admin/pages");
        }

        if (!state.success && state.message) {
            toast.error(state.message);
        }
    }, [state, router]);

    return (
        <form action={dispatch} className="flex flex-col gap-4 w-full mt-8" noValidate>
            <PageForm
                actionState={state}
                initialData={prefill ? { ...prefill, content: "", isActive: true } : undefined}
            />
            
            <div className="flex justify-end py-4 bg-brand-secondary-light border-t sticky bottom-0 z-10">
                <button
                    type="submit"
                    disabled={isPending}
                    className="bg-status-info text-white px-8 py-2.5 rounded-md hover:bg-status-info disabled:bg-border-disabled font-semibold transition-all shadow-sm"
                >
                    {isPending ? "Guardando..." : "Crear Página"}
                </button>
            </div>
        </form>
    );
}