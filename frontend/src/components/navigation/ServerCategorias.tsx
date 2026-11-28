// File: components/navigation/ServerCategorias.tsx
// Departamentos del menú de escritorio (en móvil se usa el menú lateral ServerSheetMobile).
import { getCategories } from "@/features/category/services/category-v3.service";
import { getActiveCollections } from "@/features/collection/services/collection-service";
import ClientCategoriasDesktop from "./ClientCategoriasDesktop";

export default async function ServerCategorias() {
  const [categories, collections] = await Promise.all([getCategories(), getActiveCollections()]);
  return <ClientCategoriasDesktop categories={categories} collections={collections} />;
}
