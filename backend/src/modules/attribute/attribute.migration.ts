// File: backend/src/modules/attribute/attribute.migration.ts
// Migra categories.attributes[] (embebidos) a la colección attributes + categories.attributeIds,
// y reescribe las claves/valores de los productos afectados al formato estable (slugs).
// Idempotente: si no quedan categorías con atributos embebidos, no hace nada.
import type mongoose from 'mongoose';

type Db = mongoose.mongo.Db;
type Document = mongoose.mongo.Document;
type ObjectId = mongoose.Types.ObjectId;
import { slugify } from './attribute.service';

export type LegacyAttr = { name: string; values: string[]; isVariant?: boolean; isFilterable?: boolean; icon?: string | null };
export type LegacyCategory = { _id: ObjectId; nombre: string; attributes?: LegacyAttr[] } & Document;

export interface MigrationOptions {
    apply: boolean;
    /** Se llama antes de escribir, con las categorías que se van a migrar (para respaldo). */
    onBackup?: (legacy: LegacyCategory[]) => void | Promise<void>;
}

export interface MigrationReport {
    categories: number;
    attributes: number;
    products: number;
    productsRewritten: number;
    conflicts: string[];
    applied: boolean;
}

/** Normaliza claves y valores de un mapa de atributos de producto a slugs. */
export const transformAttrMap = (src: any): any => {
    if (!src || typeof src !== 'object') return src;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(src)) {
        out[slugify(k) || k] = typeof v === 'string' ? (slugify(v) || v) : v;
    }
    return out;
};

type Def = {
    key: string;
    label: string;
    type: 'select' | 'color';
    isFilterable: boolean;
    isVariant: boolean;
    icon: string | null;
    values: Map<string, string>; // clave → texto para mostrar
    conflicts: string[];
};

export async function migrateCategoryAttributes(db: Db, opts: MigrationOptions): Promise<MigrationReport> {
    const categories = db.collection<LegacyCategory>('categories');
    const attributes = db.collection('attributes');
    const productsCol = db.collection('products');

    const legacy = await categories.find({ attributes: { $exists: true, $ne: [] } }).toArray();
    const report: MigrationReport = {
        categories: legacy.length,
        attributes: 0,
        products: 0,
        productsRewritten: 0,
        conflicts: [],
        applied: false,
    };
    if (legacy.length === 0) return report;

    // 1) Definiciones: mismo nombre en varias categorías = mismo atributo (unión de valores)
    const defs = new Map<string, Def>();
    for (const cat of legacy) {
        for (const a of cat.attributes ?? []) {
            const key = slugify(a.name);
            if (!key) continue;
            let def = defs.get(key);
            if (!def) {
                def = {
                    key,
                    label: a.name.trim(),
                    type: key.includes('color') ? 'color' : 'select',
                    isFilterable: a.isFilterable !== false,
                    isVariant: a.isVariant === true,
                    icon: a.icon ?? null,
                    values: new Map(),
                    conflicts: [],
                };
                defs.set(key, def);
            } else {
                if ((a.isFilterable !== false) !== def.isFilterable) def.conflicts.push(`isFilterable en "${cat.nombre}"`);
                if ((a.isVariant === true) !== def.isVariant) def.conflicts.push(`isVariant en "${cat.nombre}"`);
                def.isFilterable = def.isFilterable || a.isFilterable !== false;
                def.isVariant = def.isVariant || a.isVariant === true;
            }
            for (const v of a.values ?? []) {
                const vKey = slugify(v);
                if (vKey && !def.values.has(vKey)) def.values.set(vKey, v.trim());
            }
        }
    }
    report.attributes = defs.size;
    for (const d of defs.values()) {
        if (d.conflicts.length) report.conflicts.push(`${d.key}: ${[...new Set(d.conflicts)].join('; ')}`);
    }

    // 2) Productos afectados: sus claves y valores antiguos se reescriben
    const productDocs = await productsCol.find({ categoria: { $in: legacy.map((c) => c._id) } }).toArray();
    report.products = productDocs.length;
    const productUpdates = productDocs
        .map((p: any) => {
            const set: Record<string, unknown> = {};
            const atributos = transformAttrMap(p.atributos);
            if (JSON.stringify(atributos) !== JSON.stringify(p.atributos)) set.atributos = atributos;
            const detalle = transformAttrMap(p.atributosDetalle);
            if (JSON.stringify(detalle) !== JSON.stringify(p.atributosDetalle)) set.atributosDetalle = detalle;
            if (Array.isArray(p.variants)) {
                const variants = p.variants.map((v: any) => ({ ...v, atributos: transformAttrMap(v.atributos) }));
                if (JSON.stringify(variants) !== JSON.stringify(p.variants)) set.variants = variants;
            }
            return { _id: p._id, set };
        })
        .filter((u) => Object.keys(u.set).length > 0);
    report.productsRewritten = productUpdates.length;

    if (!opts.apply) return report;

    // 3) Respaldo antes de escribir
    if (opts.onBackup) await opts.onBackup(legacy);

    // 4) Crear o reutilizar atributos (idempotente por clave)
    const idByKey = new Map<string, ObjectId>();
    for (const d of defs.values()) {
        const existing = await attributes.findOne({ key: d.key, deletedAt: null });
        if (existing) {
            idByKey.set(d.key, existing._id as ObjectId);
            continue;
        }
        const { insertedId } = await attributes.insertOne({
            key: d.key,
            label: d.label,
            type: d.type,
            isFilterable: d.isFilterable,
            isVariant: d.isVariant,
            icon: d.icon,
            values: [...d.values.entries()].map(([key, label]) => ({ key, label, colorHex: null })),
            deletedAt: null,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        idByKey.set(d.key, insertedId);
    }

    // 5) Enlazar categorías y quitar el embebido
    for (const cat of legacy) {
        const ids = [...new Set((cat.attributes ?? []).map((a) => idByKey.get(slugify(a.name))).filter(Boolean))];
        await categories.updateOne({ _id: cat._id }, { $set: { attributeIds: ids }, $unset: { attributes: '' } });
    }

    // 6) Reescribir productos
    for (const u of productUpdates) {
        await productsCol.updateOne({ _id: u._id }, { $set: u.set });
    }

    // 7) El índice antiguo sobre attributes.name ya no aplica
    try {
        await categories.dropIndex('attributes.name_1');
    } catch {
        // no existía
    }

    report.applied = true;
    return report;
}
