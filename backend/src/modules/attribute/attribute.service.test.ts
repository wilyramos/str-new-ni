// File: backend/src/modules/attribute/attribute.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { AppError } from '../../utils/app-error';
import { AttributeService, normalizeSizeGuide, slugify } from './attribute.service';
import { SizeGuideInputSchema } from './attribute.schema';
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

describe('normalizeSizeGuide', () => {
    const values = [
        { key: 's', label: 'S' },
        { key: 'm', label: 'M' },
    ];
    const guide = {
        columns: ['EU', 'Pecho (cm)'],
        rows: [
            { value: 'm', cells: ['38', '88-92'] },
            { value: 's', cells: ['36', '84-88'] },
        ],
        howToMeasure: 'Mide el pecho.',
    };

    it('solo los atributos de tipo talla conservan la guía', () => {
        expect(normalizeSizeGuide('select', values, guide, { strict: true })).toBeNull();
    });

    it('ordena las filas como los valores del atributo', () => {
        const result = normalizeSizeGuide('size', values, guide, { strict: true });
        expect(result!.rows.map((r) => r.value)).toEqual(['s', 'm']);
    });

    it('rechaza filas de valores inexistentes y las descarta en modo no estricto', () => {
        const withUnknown = { ...guide, rows: [...guide.rows, { value: 'xl', cells: ['42', '96'] }] };
        expect(() => normalizeSizeGuide('size', values, withUnknown, { strict: true })).toThrow(AppError);
        expect(normalizeSizeGuide('size', values, withUnknown, { strict: false })!.rows).toHaveLength(2);
    });

    it('el esquema exige una celda por columna', () => {
        const parsed = SizeGuideInputSchema.safeParse({ columns: ['EU', 'UK'], rows: [{ value: 's', cells: ['36'] }] });
        expect(parsed.success).toBe(false);
    });
});

describe('AttributeService: renombrar tallas', () => {
    it('con la clave existente, renombrar conserva la clave y su fila de la guía', async () => {
        const repo = new FakeAttributeRepository();
        const service = new AttributeService(repo as unknown as IAttributeRepository);
        const created = await service.createAttribute({
            label: 'Talla',
            type: 'size',
            values: [{ label: 'S' }, { label: 'M' }],
            sizeGuide: { columns: ['EU'], rows: [{ value: 'm', cells: ['38'] }], howToMeasure: '' },
        });

        const updated = await service.updateAttribute(created._id as string, {
            values: [{ key: 's', label: 'S' }, { key: 'm', label: 'Mediana' }],
        });

        expect(updated!.values.map((v: { key: string; label: string }) => `${v.key}:${v.label}`)).toEqual(['s:S', 'm:Mediana']);
        expect(updated!.sizeGuide!.rows).toEqual([{ value: 'm', cells: ['38'] }]);
    });

    it('al quitar una talla, su fila desaparece de la guía', async () => {
        const repo = new FakeAttributeRepository();
        const service = new AttributeService(repo as unknown as IAttributeRepository);
        const created = await service.createAttribute({
            label: 'Talla',
            type: 'size',
            values: [{ label: 'S' }, { label: 'M' }],
            sizeGuide: { columns: ['EU'], rows: [{ value: 's', cells: ['36'] }, { value: 'm', cells: ['38'] }], howToMeasure: '' },
        });

        const updated = await service.updateAttribute(created._id as string, { values: [{ key: 's', label: 'S' }] });

        expect(updated!.sizeGuide!.rows.map((r) => r.value)).toEqual(['s']);
    });
});
