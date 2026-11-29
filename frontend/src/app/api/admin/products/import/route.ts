// File: frontend/src/app/api/admin/products/import/route.ts
// Envía el CSV a la API. Por defecto solo valida (dryRun); ?dryRun=false escribe.
import { NextRequest, NextResponse } from "next/server";
import getToken from "@/auth/token";

export async function POST(req: NextRequest) {
    const token = await getToken();
    if (!token) return NextResponse.json({ message: "No autorizado" }, { status: 401 });

    const dryRun = req.nextUrl.searchParams.get("dryRun") !== "false";
    const csv = await req.text();

    const res = await fetch(`${process.env.API_URL}/products/v3/admin/import?dryRun=${dryRun}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "text/csv" },
        body: csv,
        cache: "no-store",
    });
    const data = await res.json().catch(() => ({ message: "Respuesta inválida del servidor" }));
    return NextResponse.json(data, { status: res.status });
}
