// File: backend/src/modules/product/product-detail.migration.integration.test.ts
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { startMongo, stopMongo, clearDb } from '../../testing/mongo-memory';
import { migrateProductDetail } from './product-detail.migration';

let server: MongoMemoryServer;

beforeAll(async () => {
    server = await startMongo();
}, 180_000);

afterAll(async () => {
    await stopMongo(server);
});

beforeEach(async () => {
    await clearDb();
    await mongoose.connection.db!.collection('products').insertOne({
        nombre: 'Polo',
        productId: 'PRD-000001',
        atributos: { color: 'rojo' },
        atributosDetalle: { color: { value: 'rojo', icon: 'https://x/y.png', isFeatured: true } },
    });
});

describe('migrateProductDetail', () => {
    it('simulación: informa sin escribir', async () => {
        const r = await migrateProductDetail(mongoose.connection.db!, { apply: false });
        expect(r.productsToClean).toBe(1);
        expect(r.applied).toBe(false);
        const p: any = await mongoose.connection.db!.collection('products').findOne({});
        expect(p.atributosDetalle.color.value).toBe('rojo');
    });

    it('aplica: deja solo isFeatured, quita productId y el índice antiguo', async () => {
        const db = mongoose.connection.db!;
        await db.collection('products').createIndex({ productId: 1 }, { unique: true, sparse: true, name: 'productId_1' });
        const r = await migrateProductDetail(db, { apply: true });
        expect(r.applied).toBe(true);
        expect(r.indexDropped).toBe(true);
        const p: any = await db.collection('products').findOne({});
        expect(p.atributosDetalle).toEqual({ color: { isFeatured: true } });
        expect(p.productId).toBeUndefined();
        expect(p.atributos).toEqual({ color: 'rojo' });
    });

    it('es idempotente', async () => {
        const db = mongoose.connection.db!;
        await migrateProductDetail(db, { apply: true });
        const second = await migrateProductDetail(db, { apply: true });
        expect(second.productsToClean).toBe(0);
        expect(second.applied).toBe(false);
    });
});
