// File: backend/src/modules/category/category.queries.ts
// API de lectura del módulo category para otros módulos (product, line...).
// Así ningún otro módulo importa el modelo de categoría directamente.
import CategoryModel from './category.model';

/** Existe una categoría activa con ese ID. */
export const categoryExists = async (id: string): Promise<boolean> =>
    !!(await CategoryModel.exists({ _id: id, deletedAt: null }));

/** Categorías por slug (sin filtrar eliminadas, igual que antes en product). */
export const findCategoriesBySlugs = (slugs: string[]) =>
    CategoryModel.find({ slug: { $in: slugs } }).select('_id slug nombre').lean();

/** Categoría por slug (sin filtrar eliminadas, igual que antes en product). */
export const findCategoryIdBySlug = (slug: string) =>
    CategoryModel.findOne({ slug }).select('_id').lean();
