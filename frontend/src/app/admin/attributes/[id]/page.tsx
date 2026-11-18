// File: frontend/app/admin/attributes/[id]/page.tsx
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getTokenOptional } from "@/auth/dal";
import { attributeService } from "@/features/attribute/services/attribute-v3.service";
import { EditAttributeClient } from "@/features/attribute/components/admin/AttributeFormClients";
import { AdminCompactHeader } from "@/components/admin/ui/layout/AdminCompactHeader";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Editar Atributo | Panel de Administración",
  description: "Editar nombre, valores y configuración del atributo",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditAttributePage({ params }: PageProps) {
  const { id } = await params;
  const token = await getTokenOptional();
  const attribute = await attributeService.getById(id, token ?? undefined).catch(() => null);
  if (!attribute) notFound();

  return (
    <div className="flex flex-col min-h-full bg-brand-secondary-light/40">
      <AdminCompactHeader
        breadcrumbs={[
          { label: "Catálogo", href: "/admin/products" },
          { label: "Atributos", href: "/admin/attributes" },
          { label: attribute.label },
        ]}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/attributes">
              <ArrowLeft />
              Volver al listado
            </Link>
          </Button>
        }
      />
      <div className="p-4 md:p-6 max-w-4xl w-full mx-auto">
        <EditAttributeClient initialData={attribute} />
      </div>
    </div>
  );
}
