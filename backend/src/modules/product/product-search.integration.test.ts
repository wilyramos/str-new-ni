// File: backend/src/modules/product/product-search.integration.test.ts
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { startMongo, stopMongo, clearDb } from '../../testing/mongo-memory';
import { ProductService } from './product.service';
import { ProductRepository } from './repositories/product.repository';
import ProductModel from '../../models/product.model';
import CategoryModel from '../category/category.model';

let server: MongoMemoryServer;
let service: ProductService;

beforeAll(async () => {
    server = await startMongo();
    service = new ProductService(new ProductRepository());
}, 180_000);

afterAll(async () => {
    await stopMongo(server);
});

beforeEach(async () => {
    await clearDb();
    const cat = await CategoryModel.create({ nombre: 'Ropa', slug: 'ropa' });
    for (let i = 1; i <= 3; i++) {
        await ProductModel.create({
            nombre: `Polo ${i}`, slug: `polo-${i}`, precio: 40, costo: 15, stock: 2, categoria: cat._id,
            isActive: true, imagenes: [], variants: [{ nombre: 'Rojo M', sku: `POLO-${i}-M`, costo: 14, precio: 40, stock: 1, atributos: { talla: 'm' } }],
        });
    }
});

describe('búsqueda de staff', () => {
    it('escapa el término: caracteres de regex no revientan la consulta', async () => {
        await expect(service.searchStaff('(', '10')).resolves.toEqual([]);
        await expect(service.searchStaff('a+)+$', '10')).resolves.toEqual([]);
    });

    it('sin costo para vendedor (ni en producto ni en variantes)', async () => {
        const rows: any[] = await service.searchStaff('polo', '10', false);
        expect(rows.length).toBe(3);
        expect(rows[0].costo).toBeUndefined();
        expect(rows[0].variants[0].costo).toBeUndefined();
    });

    it('con costo para administrador', async () => {
        const rows: any[] = await service.searchStaff('polo', '10', true);
        expect(rows[0].costo).toBe(15);
        expect(rows[0].variants[0].costo).toBe(14);
    });

    it('devuelve la categoría poblada y acota el límite a 50', async () => {
        const rows: any[] = await service.searchStaff('polo', '10', false);
        expect(rows[0].categoria).toMatchObject({ nombre: 'Ropa' });
        await expect(service.searchStaff('polo', '999', false)).resolves.toHaveLength(3);
        await expect(service.searchStaff('   ', '10', false)).rejects.toThrow();
    });

    it('encuentra por SKU de variante', async () => {
        const rows: any[] = await service.searchStaff('POLO-2-M', '10', false);
        expect(rows.map((r) => r.nombre)).toEqual(['Polo 2']);
    });
});

