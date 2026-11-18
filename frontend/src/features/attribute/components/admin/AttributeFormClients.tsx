// File: frontend/src/features/attribute/components/admin/AttributeFormClients.tsx
"use client";

import { useEffect, useTransition, useActionState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  createAttributeAction,
  updateAttributeAction,
  type AttributeActionState,
} from "@/features/attribute/actions/attribute-v3.actions";
import type { Attribute } from "@/features/attribute/schemas/attribute.schema";
import BaseAttributeForm from "./BaseAttributeForm";

const LIST_PATH = "/admin/attributes";

// Un único cliente para alta y edición: comparten el mismo ciclo de estado y redirección.
function useAttributeFormState(action: (prev: AttributeActionState<null>, fd: FormData) => Promise<AttributeActionState<null>>) {
  const router = useRouter();
  const [isPendingClient, startTransition] = useTransition();
  const [state, formAction, isPendingServer] = useActionState<AttributeActionState<null>, FormData>(action, null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toast.success(state.message || "Guardado correctamente");
      router.push(LIST_PATH);
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state, router]);

  return {
    router,
    state,
    isPending: isPendingClient || isPendingServer,
    submit: (formData: FormData) => startTransition(() => formAction(formData)),
  };
}

export function CreateAttributeClient() {
  const { router, state, isPending, submit } = useAttributeFormState(createAttributeAction);
  return (
    <BaseAttributeForm
      actionState={state}
      isPending={isPending}
      onSubmit={submit}
      onCancel={() => router.push(LIST_PATH)}
    />
  );
}

export function EditAttributeClient({ initialData }: { initialData: Attribute }) {
  const bound = (prev: AttributeActionState<null>, fd: FormData) => updateAttributeAction(initialData._id, prev, fd);
  const { router, state, isPending, submit } = useAttributeFormState(bound);
  return (
    <BaseAttributeForm
      initialData={initialData}
      isEditing
      actionState={state}
      isPending={isPending}
      onSubmit={submit}
      onCancel={() => router.push(LIST_PATH)}
    />
  );
}
