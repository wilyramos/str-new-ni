// File: backend/src/scripts/migrate-product-detail.ts
// CLI de la limpieza de productos (atributosDetalle y productId). La lógica vive en
// modules/product/product-detail.migration.ts.
//
// Uso:
//   npx ts-node src/scripts/migrate-product-detail.ts           → simulación (no escribe)
//   npx ts-node src/scripts/migrate-product-detail.ts --apply   → ejecuta
import mongoose from 'mongoose';
import { env } from '../config/env';
import { migrateProductDetail } from '../modules/product/product-detail.migration';

const apply = process.argv.includes('--apply');

async function main() {
    await mongoose.connect(env.DATABASE_URL);
    try {
        const report = await migrateProductDetail(mongoose.connection.db!, { apply });
        console.log(`Productos a limpiar: ${report.productsToClean}`);
        console.log(`Índice productId_1 eliminado: ${report.indexDropped}`);
        console.log(report.applied ? 'Limpieza aplicada.' : 'Simulación: no se escribió nada.');
    } finally {
        await mongoose.disconnect();
    }
}

main().catch((err) => {
    console.error('Error en la limpieza:', err);
    process.exit(1);
});
