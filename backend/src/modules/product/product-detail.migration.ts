// File: backend/src/modules/product/product-detail.migration.ts
// Limpia datos antiguos de productos:
//  - atributosDetalle[k] pierde value e icon (el valor vive en `atributos`, el icono en la definición del atributo).
//  - Se elimina el campo productId (no lo usa ningún código) y su índice antiguo, si existe.
// Idempotente: una segunda ejecución no encuentra nada que cambiar.
import type mongoose from 'mongoose';

type Db = mongoose.mongo.Db;

export interface ProductDetailMigrationReport {
    productsToClean: number;
    applied: boolean;
    indexDropped: boolean;
}

export async function migrateProductDetail(db: Db, opts: { apply: boolean }): Promise<ProductDetailMigrationReport> {
    const products = db.collection('products');
    const dirty = await products
        .find({
            $or: [
                { 'atributosDetalle.value': { $exists: true } },
                { 'atributosDetalle.icon': { $exists: true } },
                { productId: { $exists: true } },
            ],
        })
        .project({ _id: 1 })
        .toArray();

    const report: ProductDetailMigrationReport = { productsToClean: dirty.length, applied: false, indexDropped: false };
    if (!opts.apply || dirty.length === 0) return report;

    // atributosDetalle es un objeto cuyas claves son los atributos: se recorre en cliente para no depender de operadores de actualización por clave
    const all = await products.find({ atributosDetalle: { $exists: true, $ne: null } }).project({ atributosDetalle: 1 }).toArray();
    for (const p of all) {
        const detalle = (p as any).atributosDetalle as Record<string, Record<string, unknown>> | undefined;
        if (!detalle || typeof detalle !== 'object') continue;
        const clean: Record<string, { isFeatured: boolean }> = {};
        for (const [key, item] of Object.entries(detalle)) {
            clean[key] = { isFeatured: item?.isFeatured === true || item?.isFeatured === 'true' };
        }
        await products.updateOne({ _id: p._id }, { $set: { atributosDetalle: clean } });
    }
    await products.updateMany({ productId: { $exists: true } }, { $unset: { productId: '' } });

    try {
        await products.dropIndex('productId_1');
        report.indexDropped = true;
    } catch {
        // el índice no existía
    }

    report.applied = true;
    return report;
}
