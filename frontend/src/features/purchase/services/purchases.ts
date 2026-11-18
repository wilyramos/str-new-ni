import "server-only";


import getToken from "@/auth/token";
import { purchasesResponseSchema, purchaseSchemaPopulated } from "@/features/purchase/schemas/purchase.schema";



export const getPurchase = async (id: string) => {
    try {
        const token = await getToken();
        const url = `${process.env.API_URL}/purchases/v3/${id}`;

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            return null;
        }

        // El backend responde { success, message, data }
        const { data } = await response.json();
        const result = purchaseSchemaPopulated.safeParse(data);

        if (!result.success) {
            return null;
        }

        return result.data;
    } catch (error) {
        console.error(error);
        return null;
    }
}

type getPurchasesParams = {
    page?: number;
    limit?: number;
    numeroCompra?: string;
    proveedor?: string;
    fecha?: string;
    // total?: string;
}

export const getPurchases = async ({ page = 1, limit = 10, ...filters }: getPurchasesParams) => {
    try {

        const token = await getToken();
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(filters)) {
            if (value) {
                params.append(key, value);
            }
        }

        params.set('page', page.toString());
        params.set('limit', limit.toString());
        const url = `${process.env.API_URL}/purchases/v3?${params.toString()}`;

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });


        if (!response.ok) {
            return null;
        }

        // El backend responde { success, message, data, meta: { total, page, pages, limit } }
        const { data, meta } = await response.json();

        const result = purchasesResponseSchema.safeParse({
            total: meta?.total,
            page: meta?.page,
            limit: meta?.limit,
            purchases: data,
        });
        if (!result.success) {
            console.error("Schema validation error:", result.error.format());
            return null;
        }
        return result.data;
    } catch (error) {
        console.error(error);
        return  null;
    }
}