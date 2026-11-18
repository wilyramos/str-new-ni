"use server"

import { ProductListSchema } from "@/features/product/schemas/product.schema";

export const searchProductsIndex = async (query: string) => {
    if (!query || query.trim() === "") {
        return [];
    }
    try {
        const url = `${process.env.API_URL}/products/v3/searchindex?query=${encodeURIComponent(query)}`;
        const req = await fetch(url);

        if (!req.ok) {
            return [];
        }
        console.log("Ressss:", req);

        const json = await req.json();
        console.log("json", json)
        const products = ProductListSchema.parse(json);
        return products;
    } catch (error) {
        console.error("Error searching products:", error);
        return [];
    }
}