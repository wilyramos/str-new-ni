// File: backend/src/modules/product/product-admin.integration.test.ts
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { startMongo, stopMongo, clearDb } from '../../testing/mongo-memory';
import { ProductAdminService } from './product-admin.service';
import { ProductRepository } from './repositories/product.repository';
import ProductModel from '../../models/product.model';
import CategoryModel from '../category/category.model';

let server: MongoMemoryServer;
let admin: ProductAdminService;
let categoriaId: string;

beforeAll(async () => {
    server = await startMongo();
    admin = new ProductAdminService(new ProductRepository());
}, 180_000);

afterAll(async () => {
    await stopMongo(server);
});

beforeEach(async () => {
    await clearDb();
    const cat = await CategoryModel.create({ nombre: 'Ropa', slug: 'ropa' });
    categoriaId = String(cat._id);
});

const baseBody = () => ({
    nombre: 'Polo básico',
    precio: 50,
    costo: 20,
    stock: 5,
    categoria: categoriaId,
    atributos: { color: 'rojo' },
    // Forma antigua del frontend: value/icon se ignoran al guardar, solo cuenta isFeatured
    atributosDetalle: { color: { value: 'rojo', icon: 'https://x/y.png', isFeatured: true } },
    isActive: true,
    tags: ['basico'],
    collections: [],
    complementarios: [],
});

// create() responde solo con un mensaje: el producto se recupera de la base
const createOne = async () => {
    await admin.create(baseBody() as any);
    return ProductModel.findOne({ nombre: 'Polo básico' }).lean();
};

describe('alta y edición de productos (MongoDB real)', () => {
    it('guarda atributosDetalle solo con isFeatured', async () => {
        const created: any = await createOne();
        const doc: any = await ProductModel.findById(created._id).lean();
        expect(doc.atributosDetalle.color).toEqual({ isFeatured: true });
        expect(doc.atributos).toEqual({ color: 'rojo' });
    });

    it('editar sin enviar isActive/tags/colecciones no los reinicia', async () => {
        const created: any = await createOne();
        await ProductModel.updateOne({ _id: created._id }, { $set: { isActive: false, tags: ['liquidacion'], collections: [new mongoose.Types.ObjectId()] } });

        await admin.update(String(created._id), { nombre: 'Polo renombrado' } as any);

        const doc: any = await ProductModel.findById(created._id).lean();
        expect(doc.nombre).toBe('Polo renombrado');
        expect(doc.isActive).toBe(false);
        expect(doc.tags).toEqual(['liquidacion']);
        expect(doc.collections).toHaveLength(1);
    });

    it('editar cambia el destacado sin tocar los valores', async () => {
        const created: any = await createOne();
        await admin.update(String(created._id), { atributosDetalle: { color: { isFeatured: false } } } as any);
        const doc: any = await ProductModel.findById(created._id).lean();
        expect(doc.atributosDetalle.color.isFeatured).toBe(false);
        expect(doc.atributos.color).toBe('rojo');
    });
});

describe('variantes y códigos únicos', () => {
    const variant = (sku: string, atributos: Record<string, string>, barcode?: string) => ({
        sku, barcode, stock: 1, precio: 60, atributos, imagenes: [],
    });

    it('rechaza variantes duplicadas aunque cambie el orden o las mayúsculas de los atributos', async () => {
        await expect(admin.create({
            ...baseBody(),
            variants: [
                variant('V-1', { talla: 'M', color: 'Rojo' }),
                variant('V-2', { color: 'rojo', talla: 'm' }),
            ],
        } as any)).rejects.toThrow('duplicadas');
    });

    it('rechaza un SKU de variante que ya usa otro producto', async () => {
        await admin.create({ ...baseBody(), nombre: 'Polo A', sku: 'SKU-COMUN' } as any);
        await expect(admin.create({
            ...baseBody(),
            nombre: 'Polo B',
            variants: [variant('SKU-COMUN', { talla: 'S' })],
        } as any)).rejects.toThrow('ya está registrado');
    });

    it('rechaza un código repetido dentro del mismo producto', async () => {
        await expect(admin.create({
            ...baseBody(),
            sku: 'MISMO',
            variants: [variant('MISMO', { talla: 'S' })],
        } as any)).rejects.toThrow('repetido');
    });

    it('al editar un producto no choca con sus propios códigos', async () => {
        await admin.create({
            ...baseBody(),
            variants: [variant('PROPIO-1', { talla: 'S' }, 'BAR-1')],
        } as any);
        const created: any = await ProductModel.findOne({ nombre: 'Polo básico' }).lean();
        await expect(admin.update(String(created._id), {
            variants: [variant('PROPIO-1', { talla: 'S' }, 'BAR-1'), variant('PROPIO-2', { talla: 'M' })],
        } as any)).resolves.toBeDefined();
    });
});
