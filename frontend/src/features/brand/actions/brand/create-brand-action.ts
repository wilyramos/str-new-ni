//File: frontend/actions/brand/create-brand-action.ts

"use server";

import getToken from "@/auth/token";
import { createBrandSchema } from "@/features/brand/schemas/brands";
import { ErrorResponse } from "@/schemas/common";
import { revalidatePath } from "next/cache";
import { revalidateTag } from "next/cache";
import { revalidateCatalog } from "@/features/product/catalog-cache";

export type ActionStateType = { errors: string[]; success: string };

export async function createBrandAction(
    prev: ActionStateType,
    formData: FormData
): Promise<ActionStateType> {
    const token = await getToken();

    const brandData = {
        nombre: formData.get("nombre") as string,
        descripcion: formData.get("descripcion") as string,
        logo: formData.get("logo") ? (formData.get("logo") as string) : undefined
    };

    const parsed = createBrandSchema.safeParse(brandData);

    if (!parsed.success) {
        return {
            errors: parsed.error.errors.map(e => e.message),
            success: "",
        };
    }

    try {
        const res = await fetch(`${process.env.API_URL}/brands/v3`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(parsed.data),
        });

        const json = await res.json();
        if (!res.ok) {
            const err = ErrorResponse.parse(json);
            return { errors: [err.message || "Error al crear"], success: "" };
        }

        // Invalidaciones correctas
        revalidatePath("/admin/brands");
        revalidateTag("brands-storefront");
        revalidateCatalog();

        return { errors: [], success: "Marca creada correctamente" };
    } catch (error) {
        console.error("Error al crear marca:", error);
        return { errors: ["Error interno al crear la marca"], success: "" };
    }
}
