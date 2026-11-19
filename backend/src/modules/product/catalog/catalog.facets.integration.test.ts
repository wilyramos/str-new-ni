// File: backend/src/modules/product/catalog/catalog.facets.integration.test.ts
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { startMongo, stopMongo, clearDb } from '../../../testing/mongo-memory';
import { CATALOG_FACET } from './catalog.facets';

let server: MongoMemoryServer;

beforeAll(async () => {
    server = await startMongo();
}, 180_000);

afterAll(async () => {
    await stopMongo(server);
});

beforeEach(async () => {
    await clearDb();
});

describe('facetas de atributos', () => {
    it('solo expone atributos marcados como filtrables de la categoría del producto', async () => {
        const db = mongoose.connection.db!;
        const catId = new mongoose.Types.ObjectId();
        const colorId = new mongoose.Types.ObjectId();
        const tallaId = new mongoose.Types.ObjectId();

        await db.collection('attributes').insertMany([
            { _id: colorId, key: 'color', label: 'Color', isFilterable: true, values: [], deletedAt: null },
            { _id: tallaId, key: 'talla', label: 'Talla', isFilterable: false, values: [], deletedAt: null },
        ]);
        await db.collection('categories').insertOne({ _id: catId, nombre: 'Ropa', attributeIds: [colorId, tallaId], deletedAt: null });
        await db.collection('products').insertOne({
            categoria: catId,
            isActive: true,
            atributos: { color: 'rojo', talla: 'm', marca: 'x' }, // marca no está definida en la categoría
            variants: [],
        });

        const facets = await db.collection('products').aggregate(CATALOG_FACET.atributos as any[]).toArray();
        const names = facets.map((f: any) => f.name);

        expect(names).toContain('color');
        expect(names).not.toContain('talla');
        expect(names).not.toContain('marca'); // sin definición: no es filtro
        const color = facets.find((f: any) => f.name === 'color');
        expect(color.values.map((v: any) => v.value)).toEqual(['rojo']);
    });
});
