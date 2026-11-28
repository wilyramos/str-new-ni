// File: frontend/app/admin/attributes/new/page.tsx
import React from "react";

import { CreateAttributeClient } from "@/features/attribute/components/admin/AttributeFormClients";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Nuevo Atributo | Panel de Administración",
  description: "Crear un atributo reutilizable para las categorías",
};

export default function NewAttributePage() {
  return (
    <AdminPageWrapper
      title="Nuevo atributo"
      breadcrumbItems={[
        { label: "Catálogo", href: "/admin/products" },
        { label: "Atributos", href: "/admin/attributes" },
      ]}
      breadcrumbCurrent="Nuevo atributo"
      contentWidth="lg"
    >
      <CreateAttributeClient />
    </AdminPageWrapper>
  );
}
