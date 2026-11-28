// File: backend/src/scripts/seed-demo-catalog.ts
// Carga (o borra) el catálogo de DEMOSTRACIÓN: marcas ficticias, categorías, productos,
// banners y secciones de portada. Pensado para desarrollo y presentaciones, no para producción.
//
// Uso:
//   npx ts-node src/scripts/seed-demo-catalog.ts            → crea/actualiza la demo
//   npx ts-node src/scripts/seed-demo-catalog.ts --remove   → borra la demo
import mongoose from 'mongoose';
import { env } from '../config/env';
import { removeDemoCatalog, seedDemoCatalog } from '../seeds/demo-catalog';

const remove = process.argv.includes('--remove');

async function main() {
    await mongoose.connect(env.DATABASE_URL);
    try {
        if (remove) {
            console.log('Demo eliminada:', await removeDemoCatalog());
        } else {
            console.log('Demo cargada:', await seedDemoCatalog());
        }
    } finally {
        await mongoose.disconnect();
    }
}

main().catch((err) => {
    console.error('Error con el catálogo de demostración:', err);
    process.exit(1);
});
