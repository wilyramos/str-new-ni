// File: frontend/app/api/sales/[id]/pdf/route.ts

import { NextResponse } from "next/server";
import getToken from "@/src/auth/token";

type params = Promise<{
    id: string;
}>;


export async function GET(
    request: Request,
    { params }: { params: params }
) {
    try {
        const { id } = await params;

        const token = await getToken();
        if (!token) {
            return new NextResponse("No autorizado", { status: 401 });
        }

        const res = await fetch(`${process.env.API_URL}/sales/v3/${id}/pdf`, {
            method: "GET",
            headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
            return new NextResponse("Error al obtener PDF", { status: 500 });
        }

        const buffer = await res.arrayBuffer();

        return new NextResponse(buffer, {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": "inline; filename=receipt.pdf",
            },
        });
    } catch (error) {
        console.error("Error en la ruta PDF:", error);
        return new NextResponse("Error al obtener PDF", { status: 500 });
    }
}
