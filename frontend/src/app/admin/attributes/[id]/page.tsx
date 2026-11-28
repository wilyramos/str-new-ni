// File: frontend/app/admin/attributes/[id]/page.tsx
import React from "react";
import { notFound } from "next/navigation";

import { getTokenOptional } from "@/auth/dal";
import { attributeService } from "@/features/attribute/services/attribute-v3.service";
import { EditAttributeClient } from "@/features/attribute/components/admin/AttributeFormClients";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";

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
    <AdminPageWrapper
      title={attribute.label}
      breadcrumbItems={[
        { label: "Catálogo", href: "/admin/products" },
        { label: "Atributos", href: "/admin/attributes" },
      ]}
      breadcrumbCurrent={attribute.label}
      contentWidth="lg"
    >
      <EditAttributeClient initialData={attribute} />
    </AdminPageWrapper>
  );
}
