// File: frontend/src/app/api/admin/products/export/route.ts
// Descarga el CSV de productos desde la API, con la sesión del administrador.
import { NextResponse } from "next/server";
import getToken from "@/auth/token";

export async function GET() {
    const token = await getToken();
    if (!token) return NextResponse.json({ message: "No autorizado" }, { status: 401 });

    const res = await fetch(`${process.env.API_URL}/products/v3/admin/export`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
    });
    if (!res.ok) return NextResponse.json({ message: "No se pudo exportar" }, { status: res.status });

    return new NextResponse(await res.arrayBuffer(), {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": res.headers.get("Content-Disposition") ?? 'attachment; filename="productos.csv"',
        },
    });
}
