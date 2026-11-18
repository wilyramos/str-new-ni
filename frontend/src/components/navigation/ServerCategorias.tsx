// File: components/store/ServerCategorias.tsx
import { getCategories } from "@/features/category/services/category-v3.service";
import { getActiveCollections } from "@/features/collection/services/collection-service";
import ClientCategorias from "./ClientCategorias";
import ClientCategoriasDesktop from "./ClientCategoriasDesktop";

export default async function ServerCategorias() {
  const [categories, collections] = await Promise.all([
    getCategories(),
    getActiveCollections(),
  ]);

  return (
    <>
      <div className="md:hidden">
        <ClientCategorias categories={categories} />
      </div>

      <div className="hidden w-full md:block">
        <ClientCategoriasDesktop
          categories={categories}
          collections={collections}
        />
      </div>
    </>
  );
}