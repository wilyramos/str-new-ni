// File: backend/src/scripts/migrate-category-attributes.ts
// Migra categories.attributes[] (embebidos) a la colección attributes + categories.attributeIds.
//
// Uso:
//   npx ts-node src/scripts/migrate-category-attributes.ts                 → simulación (no escribe)
//   npx ts-node src/scripts/migrate-category-attributes.ts --apply --backup <ruta.json>
//
// Con --apply se guarda primero un respaldo JSON de las categorías afectadas.
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { env } from '../config/env';
import { slugify } from '../modules/attribute/attribute.service';

type LegacyAttr = { name: string; values: string[]; isVariant?: boolean; isFilterable?: boolean; icon?: string | null };
type LegacyCategory = { _id: mongoose.Types.ObjectId; nombre: string; attributes?: LegacyAttr[] };

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const backupIdx = args.indexOf('--backup');
const backupPath = backupIdx >= 0 ? args[backupIdx + 1] : undefined;

// Normaliza claves y valores de un mapa de atributos de producto al formato estable (slugs).
const transformAttrMap = (src: any): any => {
    if (!src || typeof src !== 'object') return src;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(src)) {
        out[slugify(k) || k] = typeof v === 'string' ? (slugify(v) || v) : v;
    }
    return out;
};

async function main() {
    if (apply && !backupPath) {
        throw new Error('Con --apply es obligatorio indicar --backup <ruta.json>');
    }

    await mongoose.connect(env.DATABASE_URL);
    const db = mongoose.connection.db!;
    const categories = db.collection<LegacyCategory>('categories');
    const attributes = db.collection('attributes');

    const legacy = await categories
        .find({ attributes: { $exists: true, $ne: [] } })
        .toArray();

    console.log(`Categorías con atributos embebidos: ${legacy.length}`);
    if (legacy.length === 0) {
        await mongoose.disconnect();
        return;
    }

    // 1) Agrupar definiciones por clave (mismo nombre en distintas categorías = mismo atributo)
    type Def = {
        key: string;
        label: string;
        type: 'select' | 'color';
        isFilterable: boolean;
        isVariant: boolean;
        icon: string | null;
        values: Map<string, string>; // key → label
        sources: string[];
        conflicts: string[];
    };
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
                    sources: [],
                    conflicts: [],
                };
                defs.set(key, def);
            } else {
                // Diferencias de configuración entre categorías: se toma la unión y se reporta
                if ((a.isFilterable !== false) !== def.isFilterable) def.conflicts.push(`isFilterable en "${cat.nombre}"`);
                if ((a.isVariant === true) !== def.isVariant) def.conflicts.push(`isVariant en "${cat.nombre}"`);
                def.isFilterable = def.isFilterable || a.isFilterable !== false;
                def.isVariant = def.isVariant || a.isVariant === true;
            }
            def.sources.push(cat.nombre);
            for (const v of a.values ?? []) {
                const vKey = slugify(v);
                if (vKey && !def.values.has(vKey)) def.values.set(vKey, v.trim());
            }
        }
    }

    // 2) Informe
    console.log(`\nAtributos a crear/reutilizar: ${defs.size}`);
    for (const d of defs.values()) {
        console.log(`  - ${d.key} (${d.type}) valores=${d.values.size} usado en: ${[...new Set(d.sources)].join(', ')}`);
        if (d.conflicts.length) console.log(`    ⚠ conflictos (se usó la unión): ${[...new Set(d.conflicts)].join('; ')}`);
    }

    // 2b) Productos: sus atributos guardan nombres/valores antiguos y deben reescribirse
    const productsCol = db.collection('products');
    const productDocs = await productsCol.find({ categoria: { $in: legacy.map((c) => c._id) } }).toArray();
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
    console.log(`Productos a reescribir: ${productUpdates.length} de ${productDocs.length}`);

    if (!apply) {
        console.log('\nSimulación: no se escribió nada. Use --apply --backup <ruta.json> para ejecutar.');
        await mongoose.disconnect();
        return;
    }

    // 3) Respaldo antes de tocar nada
    fs.mkdirSync(path.dirname(path.resolve(backupPath!)), { recursive: true });
    fs.writeFileSync(backupPath!, JSON.stringify(legacy, null, 2));
    console.log(`\nRespaldo guardado en: ${path.resolve(backupPath!)}`);

    // 4) Crear o reutilizar atributos (idempotente por clave)
    const idByKey = new Map<string, mongoose.Types.ObjectId>();
    for (const d of defs.values()) {
        const existing = await attributes.findOne({ key: d.key, deletedAt: null });
        if (existing) {
            idByKey.set(d.key, existing._id as mongoose.Types.ObjectId);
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
    let updated = 0;
    for (const cat of legacy) {
        const ids = [...new Set((cat.attributes ?? []).map((a) => idByKey.get(slugify(a.name))).filter(Boolean))];
        await categories.updateOne(
            { _id: cat._id },
            { $set: { attributeIds: ids }, $unset: { attributes: '' } }
        );
        updated++;
    }

    // 5b) Reescribir productos
    for (const u of productUpdates) {
        await productsCol.updateOne({ _id: u._id }, { $set: u.set });
    }

    // 6) Índices: el índice antiguo sobre attributes.name ya no aplica
    try {
        await categories.dropIndex('attributes.name_1');
    } catch {
        // no existía
    }

    console.log(`\nListo. Categorías actualizadas: ${updated}. Atributos: ${idByKey.size}.`);
    await mongoose.disconnect();
}

main().catch(async (err) => {
    console.error('Error en la migración:', err);
    await mongoose.disconnect();
    process.exit(1);
});
