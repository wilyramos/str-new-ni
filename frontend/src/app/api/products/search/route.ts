// frontend/app/api/products/search/route.ts
import { NextResponse } from "next/server";
import getToken from "@/auth/token";
import { productService } from "@/features/product/services/product-v3.service";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";

    try {
        const token = await getToken();
        const results = await productService.searchStaff(q, 10, token);
        return NextResponse.json(results);
    } catch (error) {
        console.error("Proxy Search Error:", error);
        return NextResponse.json([]);
    }
}
