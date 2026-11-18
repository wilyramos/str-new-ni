// File: backend/src/modules/category/category.integration.test.ts
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { startMongo, stopMongo, clearDb } from '../../testing/mongo-memory';
import { AppError } from '../../utils/app-error';
import CategoryModel from './category.model';
import { CategoryRepository } from './repositories/category.repository';
import { CategoryService } from './category.service';
import { getCategoryFamilyIds } from './category-family';
import { AttributeRepository } from '../attribute/repositories/attribute.repository';
import { AttributeService } from '../attribute/attribute.service';
import { IAttributeRepository } from '../attribute/repositories/attribute.repository.interface';
import { ICategoryRepository } from './repositories/category.repository.interface';

let server: MongoMemoryServer;
let categories: CategoryService;
let attributes: AttributeService;

const expectAppError = async (p: Promise<unknown>, status: number) => {
    const err = await p.then(() => null, (e) => e);
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).statusCode).toBe(status);
};

beforeAll(async () => {
    server = await startMongo();
    categories = new CategoryService(new CategoryRepository() as unknown as ICategoryRepository);
    attributes = new AttributeService(new AttributeRepository() as unknown as IAttributeRepository);
}, 180_000);

afterAll(async () => {
    await stopMongo(server);
});

beforeEach(async () => {
    await clearDb();
    await CategoryModel.syncIndexes();
});

describe('categorías con atributos por referencia', () => {
    it('guarda attributeIds y los devuelve poblados', async () => {
        const color = await attributes.createAttribute({ label: 'Color', values: [{ label: 'Rojo', colorHex: '#ff0000' }] });
        const cat = await categories.createCategory({ nombre: 'Ropa', attributeIds: [String(color._id)] } as any);

        const found = await categories.getCategoryById(String((cat as any)._id));
        const attr = (found as any).attributeIds[0];
        expect(attr.key).toBe('color');
        expect(attr.label).toBe('Color');
        expect(attr.values[0]).toMatchObject({ key: 'rojo', label: 'Rojo', colorHex: '#ff0000' });
    });

    it('rechaza atributos inexistentes', async () => {
        await expectAppError(
            categories.createCategory({ nombre: 'Ropa', attributeIds: [new mongoose.Types.ObjectId().toString()] } as any),
            400
        );
    });

    it('no elimina un atributo mientras una categoría lo use', async () => {
        const talla = await attributes.createAttribute({ label: 'Talla', values: [{ label: 'M' }] });
        const cat = await categories.createCategory({ nombre: 'Ropa', attributeIds: [String(talla._id)] } as any);

        await expectAppError(attributes.deleteAttribute(String(talla._id)), 400);

        await categories.updateCategory(String((cat as any)._id), { attributeIds: [] } as any);
        await expect(attributes.deleteAttribute(String(talla._id))).resolves.toEqual({ ok: true });
    });
});

describe('jerarquía', () => {
    let root: string, a: string, b: string, c: string, x: string;

    beforeEach(async () => {
        const mk = async (nombre: string, parent: string | null = null) =>
            String(((await categories.createCategory({ nombre, parent } as any)) as any)._id);
        root = await mk('Raiz');
        a = await mk('A', root);
        b = await mk('B', a);
        c = await mk('C', b);
        x = await mk('X');
    });

    it('rechaza mover una categoría bajo un descendiente', async () => {
        await expectAppError(categories.updateCategory(a, { parent: c as any }), 400);
    });

    it('reorder sin padre conserva la jerarquía', async () => {
        await categories.reorderCategories([{ id: b, order: 7 }]);
        const doc = await CategoryModel.findById(b).lean();
        expect(String(doc!.parent)).toBe(a);
        expect(doc!.order).toBe(7);
    });

    it('reorder con ciclo en el mismo lote no escribe nada', async () => {
        await expectAppError(
            categories.reorderCategories([
                { id: x, order: 1, parent: a },
                { id: a, order: 2, parent: x },
            ]),
            400
        );
        const doc = await CategoryModel.findById(x).lean();
        expect(doc!.parent).toBeNull();
    });

    it('familia incluye todos los niveles', async () => {
        const family = await getCategoryFamilyIds(root);
        expect(family.sort()).toEqual([root, a, b, c].sort());
    });

    it('no borra con subcategorías ni con productos asociados', async () => {
        await expectAppError(categories.deleteCategory(a), 400);

        await mongoose.connection.db!.collection('products').insertOne({ categoria: new mongoose.Types.ObjectId(c), isActive: true, deletedAt: null });
        await expectAppError(categories.deleteCategory(c), 400);

        await expect(categories.deleteCategory(x)).resolves.toBeTruthy();
    });
});
