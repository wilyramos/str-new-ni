// File: backend/src/modules/category/category.delete.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { AppError } from '../../utils/app-error';
import { CategoryService } from './category.service';
import { ICategoryRepository } from './repositories/category.repository.interface';

class FakeRepo implements Partial<ICategoryRepository> {
    children: Array<{ nombre: string }> = [];
    products = 0;
    deleted: string[] = [];
    async findActiveChildrenForCategories() { return this.children as any; }
    async countProductsByCategoryIds() { return this.products; }
    async softDelete(id: string) { this.deleted.push(id); return { _id: id } as any; }
    async bulkSoftDelete(ids: string[]) { this.deleted.push(...ids); return ids.length; }
}

describe('CategoryService — borrado', () => {
    let repo: FakeRepo;
    let service: CategoryService;

    beforeEach(() => {
        repo = new FakeRepo();
        service = new CategoryService(repo as unknown as ICategoryRepository);
    });

    it('no borra una categoría con subcategorías activas', async () => {
        repo.children = [{ nombre: 'Laptops' }];
        const err = await service.deleteCategory('c1').catch((e) => e);
        expect(err).toBeInstanceOf(AppError);
        expect(repo.deleted).toHaveLength(0);
    });

    it('no borra una categoría con productos asociados', async () => {
        repo.products = 3;
        await expect(service.deleteCategory('c1')).rejects.toBeInstanceOf(AppError);
        expect(repo.deleted).toHaveLength(0);
    });

    it('bulkDelete aplica la misma validación', async () => {
        repo.products = 1;
        await expect(service.bulkDelete(['c1', 'c2'])).rejects.toBeInstanceOf(AppError);
        expect(repo.deleted).toHaveLength(0);
    });

    it('borra cuando no hay dependencias', async () => {
        await service.deleteCategory('c1');
        expect(repo.deleted).toEqual(['c1']);
    });
});
