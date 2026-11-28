// File: frontend/app/admin/categorys/[id]/page.tsx
import React from "react";
import { notFound } from "next/navigation";

import { categoryService } from "@/features/category/services/category-v3.service";
import { getAttributes } from "@/features/attribute/services/attribute-v3.service";
import EditCategoryClient from "@/features/category/components/admin/categories-v3/EditCategoryClient";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import AdminCountBadge from "@/components/admin/ui/layout/AdminCountBadge";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Editar Categoría | Panel de Administración",
  description: "Actualizar propiedades, imágenes y atributos de la categoría",
};

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCategoryV3Page({ params }: EditPageProps) {
  const { id } = await params;

  const [category, tree, availableAttributes] = await Promise.all([
    categoryService.getById(id).catch(() => null),
    categoryService.getTree().catch(() => []),
    getAttributes().catch(() => []),
  ]);

  if (!category) {
    notFound();
  }

  return (
    <AdminPageWrapper
      title={category.nombre}
      breadcrumbItems={[
        { label: "Catálogo", href: "/admin/products" },
        { label: "Categorías", href: "/admin/categorys" },
      ]}
      breadcrumbCurrent={category.nombre}
      badge={<AdminCountBadge value={category._id} />}
      contentWidth="xl"
    >
      <EditCategoryClient initialData={category} tree={tree} availableAttributes={availableAttributes} />
    </AdminPageWrapper>
  );
}
