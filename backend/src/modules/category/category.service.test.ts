// File: backend/src/modules/category/category.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { AppError } from '../../utils/app-error';
import { CategoryService } from './category.service';
import { ICategoryRepository } from './repositories/category.repository.interface';

// Repositorio en memoria: solo implementa lo que usa el servicio en estos casos.
class FakeCategoryRepository implements Partial<ICategoryRepository> {
    parents = new Map<string, string | null>();   // id → padre
    attributeIds = new Set<string>();             // atributos activos existentes
    batch: Array<{ id: string; order: number; parent?: string | null }> = [];

    async findById(id: string) {
        return this.parents.has(id) ? ({ _id: id, slug: id, nombre: id, isActive: true } as any) : null;
    }
    async findParentIdOf(id: string) {
        return this.parents.has(id)
            ? { exists: true, parent: this.parents.get(id) ?? null }
            : { exists: false, parent: null };
    }
    async findAllParentMap() {
        return new Map(this.parents);
    }
    async findByNameOrSlug() {
        return null;
    }
    async countActiveAttributes(ids: string[]) {
        return ids.filter((id) => this.attributeIds.has(id)).length;
    }
    async update(id: string, data: any) {
        return { _id: id, ...data } as any;
    }
    async create(data: any) {
        return data;
    }
    async updateOrderBatch(items: Array<{ id: string; order: number; parent?: string | null }>) {
        this.batch = items;
    }
}

const expectAppError = async (promise: Promise<unknown>, status: number, fragment: string) => {
    const err = await promise.then(
        () => null,
        (e) => e
    );
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).statusCode).toBe(status);
    expect((err as AppError).message).toContain(fragment);
};

describe('CategoryService — jerarquía', () => {
    let repo: FakeCategoryRepository;
    let service: CategoryService;

    beforeEach(() => {
        repo = new FakeCategoryRepository();
        // raíz ← A ← B ← C   (C es hijo de B, B es hijo de A)
        repo.parents.set('root', null);
        repo.parents.set('A', 'root');
        repo.parents.set('B', 'A');
        repo.parents.set('C', 'B');
        repo.parents.set('X', null);
        service = new CategoryService(repo as unknown as ICategoryRepository);
    });

    it('rechaza mover una categoría bajo uno de sus descendientes (ciclo)', async () => {
        // A pasa a ser hijo de C, que ya es descendiente de A
        await expectAppError(service.updateCategory('A', { parent: 'C' as any }), 400, 'ciclos');
    });

    it('rechaza ser padre de sí misma', async () => {
        await expectAppError(service.updateCategory('X', { parent: 'X' as any }), 400, 'sí misma');
    });

    it('rechaza un padre inexistente', async () => {
        await expectAppError(service.updateCategory('X', { parent: 'nope' as any }), 404, 'no existe');
    });

    it('permite mover una hoja bajo otra rama', async () => {
        await expect(service.updateCategory('C', { parent: 'X' as any })).resolves.toBeTruthy();
    });

    it('reorder: detecta ciclos que aparecen solo al combinar cambios del lote', async () => {
        // X → A y A → X en el mismo lote: cada cambio por separado parece válido
        await expectAppError(
            service.reorderCategories([
                { id: 'X', order: 1, parent: 'A' },
                { id: 'A', order: 2, parent: 'X' },
            ]),
            400,
            'ciclos'
        );
        expect(repo.batch).toHaveLength(0); // no se escribió nada
    });

    it('reorder: rechaza padres inexistentes', async () => {
        await expectAppError(
            service.reorderCategories([{ id: 'X', order: 1, parent: 'fantasma' }]),
            404,
            'no existe'
        );
    });

    it('reorder: items sin padre se mandan con parent undefined (no se toca)', async () => {
        await service.reorderCategories([{ id: 'C', order: 3 }]);
        expect(repo.batch[0].parent).toBeUndefined();
    });
});

describe('CategoryService — atributos', () => {
    let repo: FakeCategoryRepository;
    let service: CategoryService;

    beforeEach(() => {
        repo = new FakeCategoryRepository();
        repo.attributeIds.add('65f000000000000000000001');
        service = new CategoryService(repo as unknown as ICategoryRepository);
    });

    it('acepta atributos existentes', async () => {
        await expect(
            service.createCategory({ nombre: 'Ropa', attributeIds: ['65f000000000000000000001'] } as any)
        ).resolves.toBeTruthy();
    });

    it('rechaza atributos inexistentes o eliminados', async () => {
        await expectAppError(
            service.createCategory({ nombre: 'Ropa', attributeIds: ['65f000000000000000000099'] } as any),
            400,
            'no existen'
        );
    });
});
