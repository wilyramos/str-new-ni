// File: frontend/app/admin/attributes/new/page.tsx
import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { CreateAttributeClient } from "@/features/attribute/components/admin/AttributeFormClients";
import { AdminCompactHeader } from "@/components/admin/ui/layout/AdminCompactHeader";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Nuevo Atributo | Panel de Administración",
  description: "Crear un atributo reutilizable para las categorías",
};

export default function NewAttributePage() {
  return (
    <div className="flex flex-col min-h-full bg-brand-secondary-light/40">
      <AdminCompactHeader
        breadcrumbs={[
          { label: "Catálogo", href: "/admin/products" },
          { label: "Atributos", href: "/admin/attributes" },
          { label: "Nuevo Atributo" },
        ]}
        actions={
          <Button asChild variant="ghost" size="sm" className="h-7 px-2.5 text-xs text-text-tertiary hover:text-text-primary border border-border-primary bg-white">
            <Link href="/admin/attributes">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              Volver al listado
            </Link>
          </Button>
        }
      />
      <div className="p-4 md:p-6 max-w-4xl w-full mx-auto">
        <CreateAttributeClient />
      </div>
    </div>
  );
}
