// File: backend/src/modules/category/category-family.ts
import Category from "./category.model";

/**
 * Dado un mapa id → padre, devuelve la categoría raíz y todos sus descendientes
 * (hijos, nietos, etc.). Tolera ciclos existentes en los datos: cada nodo se visita una sola vez.
 */
export const collectFamilyIds = (rootId: string, parentOf: Map<string, string | null>): string[] => {
    const childrenOf = new Map<string, string[]>();
    for (const [id, parent] of parentOf) {
        if (!parent) continue;
        const siblings = childrenOf.get(parent) ?? [];
        siblings.push(id);
        childrenOf.set(parent, siblings);
    }

    const family: string[] = [rootId];
    const seen = new Set<string>([rootId]);
    const queue = [rootId];
    while (queue.length > 0) {
        const current = queue.shift()!;
        for (const child of childrenOf.get(current) ?? []) {
            if (seen.has(child)) continue;
            seen.add(child);
            family.push(child);
            queue.push(child);
        }
    }
    return family;
};

/** Raíz + todos sus descendientes activos. Una sola consulta. */
export const getCategoryFamilyIds = async (rootCategoryId: string): Promise<string[]> => {
    const docs = await Category.find({ deletedAt: null }).select('_id parent').lean();
    const parentOf = new Map(docs.map((d) => [d._id.toString(), d.parent ? d.parent.toString() : null]));
    return collectFamilyIds(rootCategoryId, parentOf);
};
