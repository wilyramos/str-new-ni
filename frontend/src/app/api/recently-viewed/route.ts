import { NextResponse } from "next/server";
import { GetProductsBySlug } from "@/features/product/services/product-catalog.service";
import { toProductSnapshot } from "@/features/recently-viewed/lib/snapshot";
import { RecentlyViewedRequestSchema } from "@/features/recently-viewed/schemas/recently-viewed.schema";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Devuelve los datos actuales de los productos vistos. Los slugs que ya no existen
 * o no están publicados se omiten, así la sección nunca muestra productos caídos.
 */
export async function POST(req: Request) {
    let body: { slugs: string[] };
    try {
        body = RecentlyViewedRequestSchema.parse(await req.json());
    } catch {
        return NextResponse.json({ items: [] }, { status: 400, headers: NO_STORE });
    }

    const slugs = [...new Set(body.slugs)];
    const results = await Promise.allSettled(slugs.map((slug) => GetProductsBySlug(slug)));

    const items = results.flatMap((result) => {
        if (result.status !== "fulfilled" || !result.value) return [];
        const snapshot = toProductSnapshot(result.value);
        return snapshot ? [snapshot] : [];
    });

    return NextResponse.json({ items }, { headers: NO_STORE });
}
