// components/store/ServerSheetMobile.tsx
import { getCategories } from "@/services/category-v3.service";
import ButtonShowSheetMobile from "./ButtonShowSheetMobile";
import { getActiveCollections } from "@/services/collection-service";


export default async function ServerSheetMobile() {
  const [categories, collections] = await Promise.all([
    getCategories(),
    getActiveCollections(),
  ]);

  return <ButtonShowSheetMobile categories={categories} collections={collections} />;
}