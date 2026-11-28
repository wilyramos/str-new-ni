// File: backend/src/seeds/demo-catalog.integration.test.ts
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { startMongo, stopMongo, clearDb } from '../testing/mongo-memory';
import { seedSystemCollections } from './system-collections';
import { removeDemoCatalog, seedDemoCatalog } from './demo-catalog';
import { DEMO_ATTRIBUTES, DEMO_BRANDS, DEMO_CATEGORIES, DEMO_PRODUCTS, DEMO_TAG } from './demo-catalog.data';
import Product from '../models/product.model';
import Brand from '../models/brand.model';
import Category from '../modules/category/category.model';
import Collection from '../models/collection.model';

let server: MongoMemoryServer;

beforeAll(async () => {
    server = await startMongo();
}, 180_000);

afterAll(async () => {
    await stopMongo(server);
});

beforeEach(async () => {
    await clearDb();
    await seedSystemCollections();
});

describe('catálogo de demostración', () => {
    it('es idempotente y enlaza marcas, categorías y colecciones', async () => {
        await seedDemoCatalog();
        const report = await seedDemoCatalog();

        expect(report.products).toBe(DEMO_PRODUCTS.length);
        expect(await Product.countDocuments({ tags: DEMO_TAG })).toBe(DEMO_PRODUCTS.length);

        const dress = await Product.findOne({ slug: 'vestido-midi-floral-valere' }).populate('brand categoria').lean();
        expect((dress!.brand as any).nombre).toBe('Maison Valère');
        expect((dress!.categoria as any).slug).toBe('vestidos');
        expect(dress!.variants!.length).toBe(5);

        const featured = await Collection.findOne({ slug: 'featured' }).lean();
        expect(dress!.collections!.map(String)).toContain(String(featured!._id));

        const vestidos = await Category.findOne({ slug: 'vestidos' }).lean();
        const mujer = await Category.findOne({ slug: 'mujer' }).lean();
        expect(String(vestidos!.parent)).toBe(String(mujer!._id));
    });

    it('al borrar conserva marcas que tengan productos reales', async () => {
        await seedDemoCatalog();
        const brand = await Brand.findOne({ slug: 'vierra' }).lean();
        const category = await Category.findOne({ slug: 'camisas' }).lean();
        await Product.create({ nombre: 'Producto real', slug: 'real-1', categoria: category!._id, brand: brand!._id });

        const removed = await removeDemoCatalog();

        expect(removed.products).toBe(DEMO_PRODUCTS.length);
        expect(await Product.countDocuments()).toBe(1);
        expect(await Brand.exists({ slug: 'vierra' })).toBeTruthy();
        expect(await Brand.exists({ slug: 'maison-valere' })).toBeFalsy();
        expect(await Category.exists({ slug: 'camisas' })).toBeTruthy();
        expect(await Category.exists({ slug: 'hombre' })).toBeTruthy(); // padre de una categoría en uso
        expect(await Category.exists({ slug: 'vestidos' })).toBeFalsy();
    });

    it('los datos son coherentes: slugs únicos y referencias válidas', () => {
        const slugs = DEMO_PRODUCTS.map((p) => p.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
        expect(new Set(DEMO_CATEGORIES.map((c) => c.nombre)).size).toBe(DEMO_CATEGORIES.length);

        const brands = new Set(DEMO_BRANDS.map((b) => b.slug));
        const categories = new Set(DEMO_CATEGORIES.map((c) => c.slug));
        const values = (key: string) => new Set(DEMO_ATTRIBUTES.find((a) => a.key === key)!.values.map((v) => v.key));
        for (const p of DEMO_PRODUCTS) {
            expect(brands.has(p.brand), `${p.slug}: marca`).toBe(true);
            expect(categories.has(p.category), `${p.slug}: categoría`).toBe(true);
            expect(values('color').has(p.color), `${p.slug}: color ${p.color}`).toBe(true);
            expect(values('material').has(p.material), `${p.slug}: material ${p.material}`).toBe(true);
        }
    });
});
