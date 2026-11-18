// File: backend/src/scripts/migrate-category-attributes.ts
// CLI de la migración de atributos embebidos → colección attributes. La lógica vive en
// modules/attribute/attribute.migration.ts (probada con MongoDB en memoria).
//
// Uso:
//   npx ts-node src/scripts/migrate-category-attributes.ts                                 → simulación (no escribe)
//   npx ts-node src/scripts/migrate-category-attributes.ts --apply --backup <ruta.json>    → ejecuta
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { env } from '../config/env';
import { migrateCategoryAttributes } from '../modules/attribute/attribute.migration';

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const backupIdx = args.indexOf('--backup');
const backupPath = backupIdx >= 0 ? args[backupIdx + 1] : undefined;

async function main() {
    if (apply && !backupPath) {
        throw new Error('Con --apply es obligatorio indicar --backup <ruta.json>');
    }

    await mongoose.connect(env.DATABASE_URL);
    try {
        const report = await migrateCategoryAttributes(mongoose.connection.db!, {
            apply,
            onBackup: (legacy) => {
                fs.mkdirSync(path.dirname(path.resolve(backupPath!)), { recursive: true });
                fs.writeFileSync(backupPath!, JSON.stringify(legacy, null, 2));
                console.log(`Respaldo guardado en: ${path.resolve(backupPath!)}`);
            },
        });

        console.log(`Categorías con atributos embebidos: ${report.categories}`);
        console.log(`Atributos a crear/reutilizar: ${report.attributes}`);
        console.log(`Productos a reescribir: ${report.productsRewritten} de ${report.products}`);
        for (const c of report.conflicts) console.log(`⚠ conflicto: ${c}`);
        console.log(report.applied ? 'Migración aplicada.' : 'Simulación: no se escribió nada.');
    } finally {
        await mongoose.disconnect();
    }
}

main().catch((err) => {
    console.error('Error en la migración:', err);
    process.exit(1);
});
