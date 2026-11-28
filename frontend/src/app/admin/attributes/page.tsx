// File: frontend/app/admin/attributes/page.tsx
import Link from "next/link";
import { Plus } from "lucide-react";

import { getAttributes } from "@/features/attribute/services/attribute-v3.service";
import AttributeListClient from "@/features/attribute/components/admin/AttributeListClient";
import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Atributos | Panel de Administración",
  description: "Definiciones de atributos compartidas entre categorías",
};

export default async function AttributesIndexPage() {
  let attributes: Awaited<ReturnType<typeof getAttributes>> = [];
  try {
    attributes = await getAttributes();
  } catch (error) {
    console.error("Error al cargar los atributos:", error);
  }

  return (
    <AdminListPage
      title="Atributos"
      description="Definiciones de atributos reutilizables entre categorías."
      count={attributes.length}
      breadcrumbItems={[{ label: "Catálogo", href: "/admin/products" }]}
      breadcrumbCurrent="Atributos"
      actions={
        <Button asChild size="sm">
          <Link href="/admin/attributes/new">
            <Plus />
            Nuevo atributo
          </Link>
        </Button>
      }
    >
      <AttributeListClient data={attributes} />
    </AdminListPage>
  );
}
