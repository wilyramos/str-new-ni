"use server";

import getToken from "@/auth/token";
import { productService } from "@/features/product/services/product-v3.service";
import { Product } from "@/features/product/schemas/product.schema";

/**
 * Acción de servidor para buscar productos en el POS
 */
export async function searchProductsAction(query: string): Promise<Product[]> {
    try {
        const token = await getToken();
        return await productService.getPosProducts(query, token);
    } catch (error) {
        console.error("Error searching products:", error);
        return [];
    }
}
