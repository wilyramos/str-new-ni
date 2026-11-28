// File: frontend/app/admin/categorys/new/page.tsx
import React from "react";

import { categoryService } from "@/features/category/services/category-v3.service";
import type { CategoryTreeItem } from "@/features/category/schemas/category.schema";
import { getAttributes } from "@/features/attribute/services/attribute-v3.service";
import type { Attribute } from "@/features/attribute/schemas/attribute.schema";
import CreateCategoryClient from "@/features/category/components/admin/categories-v3/CreateCategoryClient";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "Nueva Categoría | Panel de Administración",
    description: "Crear una nueva categoría en el catálogo",
};

export default async function NewCategoryPage() {
    let tree: CategoryTreeItem[] = [];
    let availableAttributes: Attribute[] = [];
    try {
        availableAttributes = await getAttributes();
    } catch (error) {
        console.error("Error al cargar los atributos:", error);
    }
    try {
        tree = await categoryService.getTree();
    } catch (error) {
        console.error("Error al cargar el árbol de categorías:", error);
    }

    return (
        <AdminPageWrapper
            title="Nueva categoría"
            breadcrumbItems={[
                { label: "Catálogo", href: "/admin/products" },
                { label: "Categorías", href: "/admin/categorys" },
            ]}
            breadcrumbCurrent="Nueva categoría"
            contentWidth="xl"
        >
            <CreateCategoryClient tree={tree} availableAttributes={availableAttributes} />
        </AdminPageWrapper>
    );
}
