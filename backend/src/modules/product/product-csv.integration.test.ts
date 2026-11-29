// File: backend/src/modules/product/product-csv.integration.test.ts
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { startMongo, stopMongo, clearDb } from '../../testing/mongo-memory';
import { ProductAdminService } from './product-admin.service';
import { ProductRepository } from './repositories/product.repository';
import { ProductCsvService } from './product-csv.service';
import { parseCsv } from '../../utils/csv';
import ProductModel from '../../models/product.model';
import CategoryModel from '../category/category.model';
import BrandModel from '../../models/brand.model';

let server: MongoMemoryServer;
let admin: ProductAdminService;
let csv: ProductCsvService;

beforeAll(async () => {
    server = await startMongo();
    admin = new ProductAdminService(new ProductRepository());
    csv = new ProductCsvService(admin);
}, 180_000);

afterAll(async () => {
    await stopMongo(server);
});

beforeEach(async () => {
    await clearDb();
    await CategoryModel.create({ nombre: 'Vestidos', slug: 'vestidos' });
    await BrandModel.create({ nombre: 'Maison Test', slug: 'maison-test' });
});

const HEADER = 'id;slug;nombre;categoria;marca;precio;stock;sku;activo;imagenes;variante_sku;variante_precio;variante_stock;atributo:material;variante:talla';

describe('exportar e importar productos en CSV', () => {
    it('exporta una fila por variante y la reimportación en modo prueba no tiene errores', async () => {
        const cat: any = await CategoryModel.findOne({ slug: 'vestidos' }).lean();
        await admin.create({
            nombre: 'Vestido azul', precio: 90, costo: 40, stock: 0, categoria: String(cat._id),
            sku: 'VES-AZ', atributos: { material: 'seda' },
            variants: [
                { sku: 'VES-AZ-S', precio: 90, stock: 2, atributos: { talla: 's' }, imagenes: [] },
                { sku: 'VES-AZ-M', precio: 95, stock: 3, atributos: { talla: 'm' }, imagenes: [] },
            ],
        } as any);

        const out = await csv.exportCsv();
        const table = parseCsv(out.replace(/^\uFEFF/, ''), ';');
        const header = table[0];
        const variantSkuCol = header.indexOf('variante_sku');
        expect(table.slice(1).map((r) => r[variantSkuCol])).toEqual(['VES-AZ-S', 'VES-AZ-M']);

        const report = await csv.importCsv(out, { dryRun: true });
        expect(report.errores).toEqual([]);
        expect(report.aplicado).toBe(false);
        expect(report.actualizados).toBe(1);
        expect(await ProductModel.countDocuments()).toBe(1);
    });

    it('en dryRun no escribe nada, aunque el archivo sea válido', async () => {
        const text = `${HEADER}\n;vestido-nuevo;Vestido nuevo;vestidos;maison-test;120;5;VN-1;si;;;;;;\n`;
        const report = await csv.importCsv(text, { dryRun: true });
        expect(report.creados).toBe(1);
        expect(await ProductModel.countDocuments()).toBe(0);
    });

    it('crea productos con variantes y atributos desde el CSV', async () => {
        const text = [
            HEADER,
            ';vestido-lino;Vestido de lino;vestidos;maison-test;150;0;;si;https://example.com/a.jpg;LIN-S;150;4;seda;s',
            ';vestido-lino;;;;;;;;;LIN-M;150;6;;m',
        ].join('\n');
        const report = await csv.importCsv(text, { dryRun: false });
        expect(report.errores).toEqual([]);
        expect(report.aplicado).toBe(true);
        expect(report.creados).toBe(1);

        const created: any = await ProductModel.findOne({ nombre: 'Vestido de lino' }).lean();
        expect(created.variants.map((v: any) => v.sku).sort()).toEqual(['LIN-M', 'LIN-S']);
        expect(created.atributos).toEqual({ material: 'seda' });
        expect(created.stock).toBe(10);
    });

    it('actualiza un producto existente cuando el id existe', async () => {
        const created: any = await ProductModel.create({
            nombre: 'Falda', slug: 'falda', precio: 50, stock: 1, categoria: (await CategoryModel.findOne({}).lean())!._id,
            imagenes: [], tags: [], collections: [], complementarios: [], isActive: true,
        });
        const text = `${HEADER}\n${created._id};falda;Falda plisada;vestidos;maison-test;65;7;FAL-1;si;;;;;;\n`;
        const report = await csv.importCsv(text, { dryRun: false });
        expect(report.actualizados).toBe(1);
        const after: any = await ProductModel.findById(created._id).lean();
        expect(after.nombre).toBe('Falda plisada');
        expect(after.precio).toBe(65);
    });

    it('reporta categoría y marca inexistentes y no escribe nada si hay errores', async () => {
        const text = [
            HEADER,
            ';ok-1;Producto bueno;vestidos;maison-test;100;1;;si;;;;;;',
            ';mal-1;Producto malo;categoria-que-no-existe;;100;1;;si;;;;;;',
        ].join('\n');
        const report = await csv.importCsv(text, { dryRun: false });
        expect(report.errores).toHaveLength(1);
        expect(report.errores[0].fila).toBe(3);
        expect(report.errores[0].mensaje).toContain('no existe');
        expect(report.aplicado).toBe(false);
        expect(await ProductModel.countDocuments()).toBe(0);
    });

    it('rechaza un archivo sin la columna obligatoria precio', async () => {
        await expect(csv.importCsv('nombre;categoria\nX;vestidos\n', { dryRun: true })).rejects.toThrow('precio');
    });
});
