"use server"

import getToken from "@/auth/token";
import { ErrorResponse } from "@/schemas/common";
// import { revalidatePath } from "next/cache";
import { SuccessResponse } from "@/schemas/common";
import { revalidateCatalog } from "@/features/product/catalog-cache";

type ActionStateType = {
    errors: string[],
    success: string
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- firma requerida por useActionState/bind
export async function DeleteProduct(productId: string, prevState: ActionStateType) {

    const token = await getToken();
    const url = `${process.env.API_URL}/products/v3/${productId}`;
    const req = await fetch(url, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    const json = await req.json();
    if (!req.ok) {
        const error = ErrorResponse.parse(json);
        return {
            errors: [error.message],
            success: ""
        }
    }

    const success = SuccessResponse.parse(json);
    revalidateCatalog();
    return {
        errors: [],
        success: success.message
    }
}