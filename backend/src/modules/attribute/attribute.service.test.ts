// File: backend/src/modules/attribute/attribute.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { AppError } from '../../utils/app-error';
import { AttributeService, slugify } from './attribute.service';
import { IAttributeRepository } from './repositories/attribute.repository.interface';

class FakeAttributeRepository implements Partial<IAttributeRepository> {
    rows: any[] = [];
    categoriesUsing = 0;

    async findByKey(key: string) {
        return this.rows.find((r) => r.key === key && !r.deletedAt) ?? null;
    }
    async findById(id: string) {
        return this.rows.find((r) => r._id === id && !r.deletedAt) ?? null;
    }
    async findActive() {
        return this.rows.filter((r) => !r.deletedAt);
    }
    async create(data: any) {
        const row = { _id: `id${this.rows.length + 1}`, deletedAt: null, ...data };
        this.rows.push(row);
        return row;
    }
    async update(id: string, data: any) {
        const row = this.rows.find((r) => r._id === id);
        Object.assign(row, data);
        return row;
    }
    async softDelete(id: string) {
        const row = this.rows.find((r) => r._id === id);
        row.deletedAt = new Date();
        return row;
    }
    async countActiveCategoriesUsing() {
        return this.categoriesUsing;
    }
}

describe('slugify', () => {
    it('normaliza tildes, espacios y mayúsculas', () => {
        expect(slugify('Azul Marino')).toBe('azul-marino');
        expect(slugify('Talla  Única')).toBe('talla-unica');
        expect(slugify('Diseño')).toBe('diseno');
    });
});

describe('AttributeService', () => {
    let repo: FakeAttributeRepository;
    let service: AttributeService;

    beforeEach(() => {
        repo = new FakeAttributeRepository();
        service = new AttributeService(repo as unknown as IAttributeRepository);
    });

    it('genera clave y valores a partir de los textos y conserva el label original', async () => {
        const attr = await service.createAttribute({
            label: 'Color',
            values: [{ label: 'Azul Marino', colorHex: '#001f3f' }],
        });
        expect(attr.key).toBe('color');
        expect(attr.values[0]).toEqual({ key: 'azul-marino', label: 'Azul Marino', colorHex: '#001f3f' });
    });

    it('rechaza valores duplicados dentro del mismo atributo', async () => {
        await expect(
            service.createAttribute({ label: 'Talla', values: [{ label: 'M' }, { label: 'm' }] })
        ).rejects.toBeInstanceOf(AppError);
    });

    it('rechaza una clave ya existente', async () => {
        await service.createAttribute({ label: 'Color', values: [{ label: 'Rojo' }] });
        await expect(
            service.createAttribute({ label: 'Color', values: [{ label: 'Verde' }] })
        ).rejects.toBeInstanceOf(AppError);
    });

    it('la clave no cambia al actualizar', async () => {
        const attr = await service.createAttribute({ label: 'Color', values: [{ label: 'Rojo' }] });
        const updated = await service.updateAttribute(String(attr._id), { key: 'otra-clave', label: 'Colores' } as any);
        expect(updated.key).toBe('color');
        expect(updated.label).toBe('Colores');
    });

    it('no elimina un atributo asignado a categorías activas', async () => {
        const attr = await service.createAttribute({ label: 'Talla', values: [{ label: 'M' }] });
        repo.categoriesUsing = 2;
        await expect(service.deleteAttribute(String(attr._id))).rejects.toBeInstanceOf(AppError);
        expect(repo.rows[0].deletedAt).toBeNull();
    });
});
