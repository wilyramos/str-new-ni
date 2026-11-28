// File: frontend/src/features/attribute/actions/attribute-v3.actions.ts
"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { getTokenOptional } from "@/auth/dal";
import {
    attributeService,
    ATTRIBUTES_CACHE_TAG,
    getAttributeItemTag,
} from "@/features/attribute/services/attribute-v3.service";
import {
    CreateAttributeDTOSchema,
    UpdateAttributeDTOSchema,
} from "@/features/attribute/schemas/attribute.schema";
import { revalidateCatalog } from "@/features/product/catalog-cache";

export type AttributeActionState<T = unknown> = {
    ok: boolean;
    message?: string;
    error?: string;
    data?: T;
    errors?: Record<string, string[]>;
} | null;

const parseJsonField = <T,>(formData: FormData, key: string, fallback: T): T => {
    const value = formData.get(key) as string | null;
    if (!value) return fallback;
    try {
        return JSON.parse(value) as T;
    } catch {
        return fallback;
    }
};

const readAttributeFields = (formData: FormData) => ({
    label: (formData.get("label") as string | null)?.trim() ?? "",
    type: (formData.get("type") as string) || "select",
    isFilterable: formData.get("isFilterable") === "true",
    isVariant: formData.get("isVariant") === "true",
    icon: ((formData.get("icon") as string | null) ?? "").trim() || null,
    values: parseJsonField<unknown[]>(formData, "values", []),
    // Solo se envía en atributos de tipo talla; null la elimina.
    sizeGuide: parseJsonField<unknown>(formData, "sizeGuide", null),
});

function revalidateAttributes(id?: string) {
    revalidateTag(ATTRIBUTES_CACHE_TAG);
    revalidateCatalog();
    if (id) {
        revalidateTag(getAttributeItemTag(id));
        revalidatePath(`/admin/attributes/${id}`);
    }
    revalidatePath("/admin/attributes");
    // Las categorías muestran nombres de atributos; sus formularios deben refrescarse
    revalidatePath("/admin/categorys");
}

export async function createAttributeAction(
    _prevState: AttributeActionState<null>,
    formData: FormData
): Promise<AttributeActionState<null>> {
    const token = await getTokenOptional();
    if (!token) return { ok: false, error: "No autorizado. Por favor inicie sesión." };

    try {
        const key = (formData.get("key") as string | null)?.trim();
        const rawDto = { ...readAttributeFields(formData), key: key || undefined };
        const validation = CreateAttributeDTOSchema.safeParse(rawDto);
        if (!validation.success) {
            return {
                ok: false,
                error: validation.error.errors[0]?.message || "Error de validación",
                errors: validation.error.flatten().fieldErrors,
            };
        }

        await attributeService.create(validation.data, token);
        revalidateAttributes();
        return { ok: true, message: "Atributo creado exitosamente." };
    } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : "Error al crear el atributo." };
    }
}

export async function updateAttributeAction(
    id: string,
    _prevState: AttributeActionState<null>,
    formData: FormData
): Promise<AttributeActionState<null>> {
    const token = await getTokenOptional();
    if (!token) return { ok: false, error: "No autorizado. Por favor inicie sesión." };

    try {
        const validation = UpdateAttributeDTOSchema.safeParse(readAttributeFields(formData));
        if (!validation.success) {
            return {
                ok: false,
                error: validation.error.errors[0]?.message || "Error de validación",
                errors: validation.error.flatten().fieldErrors,
            };
        }

        await attributeService.update(id, validation.data, token);
        revalidateAttributes(id);
        return { ok: true, message: "Atributo actualizado exitosamente." };
    } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : "Error al actualizar el atributo." };
    }
}

export async function deleteAttributeAction(id: string): Promise<AttributeActionState<null>> {
    const token = await getTokenOptional();
    if (!token) return { ok: false, error: "No autorizado." };

    try {
        await attributeService.delete(id, token);
        revalidateAttributes(id);
        return { ok: true, message: "Atributo eliminado correctamente." };
    } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : "Error al eliminar el atributo." };
    }
}
