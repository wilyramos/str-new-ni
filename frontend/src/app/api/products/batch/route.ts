// frontend/app/api/products/batch/route.ts
import { NextResponse } from "next/server";
import getToken from "@/auth/token";
import { productService } from "@/features/product/services/product-v3.service";

export async function POST(req: Request) {
    try {
        const { ids } = await req.json();
        const token = await getToken();
        const results = await productService.getByIds(ids, token);
        return NextResponse.json(results);
    } catch (error) {
        console.error("Batch Proxy Error:", error);
        return NextResponse.json([]);
    }
}
