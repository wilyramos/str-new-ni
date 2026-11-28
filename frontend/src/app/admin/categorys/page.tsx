// File: frontend/app/admin/categorys/page.tsx
import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { categoryService } from "@/features/category/services/category-v3.service";
import type { CategoryTreeItem, CategoryResponse } from "@/features/category/schemas/category.schema";
import CategoryListClient from "@/features/category/components/admin/categories-v3/CategoryListClient";
import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import { Button } from "@/components/ui/button";

function flattenCategoryTree(
  tree: CategoryTreeItem[],
  level: number = 0,
  parentPath: string = ""
): (CategoryResponse & { level: number; pathName: string })[] {
  let result: (CategoryResponse & { level: number; pathName: string })[] = [];

  for (const item of tree) {
    const currentPathName = level === 0 ? item.nombre : `${parentPath} > ${item.nombre}`;
    const { children, ...baseItem } = item;

    result.push({
      ...baseItem,
      level,
      pathName: currentPathName,
    });

    if (children && children.length > 0) {
      result = result.concat(flattenCategoryTree(children, level + 1, currentPathName));
    }
  }

  return result;
}

export default async function CategoriesV3IndexPage() {
  const tree = await categoryService.getTree();
  const flattenedCategories = flattenCategoryTree(tree);

  return (
    <AdminListPage
      title="Categorías"
      description="Árbol de categorías del catálogo, con sus subcategorías."
      count={flattenedCategories.length}
      breadcrumbItems={[{ label: "Catálogo", href: "/admin/products" }]}
      breadcrumbCurrent="Categorías"
      actions={
        <Button asChild size="sm">
          <Link href="/admin/categorys/new">
            <Plus />
            Nueva categoría
          </Link>
        </Button>
      }
    >
      <CategoryListClient data={flattenedCategories} />
    </AdminListPage>
  );
}
