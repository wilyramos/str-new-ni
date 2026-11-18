// File: backend/src/modules/attribute/attribute.migration.integration.test.ts
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { startMongo, stopMongo, clearDb } from '../../testing/mongo-memory';
import { migrateCategoryAttributes } from './attribute.migration';

let server: MongoMemoryServer;

beforeAll(async () => {
    server = await startMongo();
}, 180_000);

afterAll(async () => {
    await stopMongo(server);
});

beforeEach(async () => {
    await clearDb();
    const db = mongoose.connection.db!;
    const ropaId = new mongoose.Types.ObjectId();
    const calzadoId = new mongoose.Types.ObjectId();
    await db.collection('categories').insertMany([
        { _id: ropaId, nombre: 'Ropa', attributes: [{ name: 'Talla', values: ['S', 'M'], isFilterable: true }] },
        { _id: calzadoId, nombre: 'Calzado', attributes: [{ name: 'talla', values: ['M', '40'], isVariant: true }] },
    ]);
    await db.collection('products').insertMany([
        { categoria: ropaId, atributos: { Talla: 'M' }, atributosDetalle: { Talla: { isFeatured: true } }, variants: [{ atributos: { Talla: 'S' } }] },
        { categoria: calzadoId, atributos: { Talla: '40' } },
    ]);
});

describe('migrateCategoryAttributes', () => {
    it('simulación: informa sin escribir', async () => {
        const report = await migrateCategoryAttributes(mongoose.connection.db!, { apply: false });
        expect(report.categories).toBe(2);
        expect(report.attributes).toBe(1);             // "Talla" y "talla" son el mismo atributo
        expect(report.conflicts.length).toBeGreaterThan(0);
        expect(report.applied).toBe(false);

        const cat = await mongoose.connection.db!.collection('categories').findOne({ nombre: 'Ropa' });
        expect(cat!.attributes).toBeDefined();          // sigue embebido
        expect(await mongoose.connection.db!.collection('attributes').countDocuments()).toBe(0);
    });

    it('aplica: crea el atributo con la unión de valores, enlaza categorías y reescribe productos', async () => {
        const db = mongoose.connection.db!;
        let backedUp = 0;
        const report = await migrateCategoryAttributes(db, { apply: true, onBackup: (legacy) => { backedUp = legacy.length; } });

        expect(backedUp).toBe(2);
        expect(report.applied).toBe(true);

        const attrs = await db.collection('attributes').find({}).toArray();
        expect(attrs).toHaveLength(1);
        expect(attrs[0].key).toBe('talla');
        expect(attrs[0].values.map((v: any) => v.key).sort()).toEqual(['40', 'm', 's'].sort());

        const cats = await db.collection('categories').find({}).toArray();
        for (const c of cats) {
            expect(c.attributes).toBeUndefined();
            expect(c.attributeIds).toEqual([attrs[0]._id]);
        }

        const products = await db.collection('products').find({}).toArray();
        const ropa = products.find((p: any) => p.variants?.length);
        expect(ropa!.atributos).toEqual({ talla: 'm' });
        expect(ropa!.atributosDetalle).toEqual({ talla: { isFeatured: true } });
        expect(ropa!.variants[0].atributos).toEqual({ talla: 's' });
    });

    it('es idempotente: una segunda ejecución no cambia nada', async () => {
        const db = mongoose.connection.db!;
        await migrateCategoryAttributes(db, { apply: true, onBackup: () => {} });
        const second = await migrateCategoryAttributes(db, { apply: true, onBackup: () => { throw new Error('no debería respaldar'); } });
        expect(second.categories).toBe(0);
        expect(second.applied).toBe(false);
        expect(await db.collection('attributes').countDocuments()).toBe(1);
    });
});
