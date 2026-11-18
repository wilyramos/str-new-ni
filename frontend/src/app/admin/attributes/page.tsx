// File: frontend/app/admin/attributes/page.tsx
import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { getAttributes } from "@/features/attribute/services/attribute-v3.service";
import AttributeListClient from "@/features/attribute/components/admin/AttributeListClient";
import { AdminCompactHeader } from "@/components/admin/ui/layout/AdminCompactHeader";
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
    <div className="flex flex-col min-h-full bg-brand-secondary-light/40">
      <AdminCompactHeader
        breadcrumbs={[
          { label: "Catálogo", href: "/admin/products" },
          { label: "Atributos" },
        ]}
        badge={
          <span className="bg-surface-secondary text-text-tertiary border border-border-primary px-1.5 py-0.5 text-[10px] font-mono font-bold">
            {attributes.length}
          </span>
        }
        actions={
          <Button asChild size="sm" className="h-7 px-3 text-xs bg-brand-primary hover:bg-brand-primary text-white font-semibold">
            <Link href="/admin/attributes/new">
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Nuevo Atributo
            </Link>
          </Button>
        }
      />
      <div className="p-4 md:p-6">
        <AttributeListClient data={attributes} />
      </div>
    </div>
  );
}
