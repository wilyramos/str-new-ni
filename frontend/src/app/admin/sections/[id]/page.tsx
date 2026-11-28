// File: frontend/app/admin/sections/[id]/page.tsx
// La edición vive en /edit (es la ruta que enlaza el listado).
import { redirect } from "next/navigation";

export default async function SectionRedirect({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    redirect(`/admin/sections/${id}/edit`);
}
