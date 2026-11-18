// File: backend/src/modules/attribute/attribute.service.ts
import { AppError } from '../../utils/app-error';
import { IAttribute, IAttributeValue } from './attribute.model';
import { IAttributeRepository } from './repositories/attribute.repository.interface';

export type AttributeValueInput = { key?: string; label: string; colorHex?: string | null };

export const slugify = (text: string): string =>
    text
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

export class AttributeService {
    constructor(private readonly repo: IAttributeRepository) { }

    /** Genera claves de valor y rechaza duplicados dentro del mismo atributo. */
    private normalizeValues(values: AttributeValueInput[]): IAttributeValue[] {
        const normalized = values.map((v) => {
            const key = v.key ? slugify(v.key) : slugify(v.label);
            if (!key) throw new AppError(`El valor "${v.label}" no genera una clave válida.`, 400);
            return { key, label: v.label.trim(), colorHex: v.colorHex ?? null };
        });
        const keys = new Set<string>();
        for (const v of normalized) {
            if (keys.has(v.key)) throw new AppError(`El valor "${v.label}" está duplicado.`, 400);
            keys.add(v.key);
        }
        return normalized;
    }

    async listAttributes(filter: Record<string, unknown> = {}) {
        return this.repo.findActive(filter);
    }

    async getAttributeById(id: string) {
        const attribute = await this.repo.findById(id);
        if (!attribute) throw new AppError('Atributo no encontrado.', 404);
        return attribute;
    }

    async createAttribute(data: {
        key?: string;
        label: string;
        type?: 'select' | 'color';
        isFilterable?: boolean;
        isVariant?: boolean;
        icon?: string | null;
        values: AttributeValueInput[];
    }) {
        const key = slugify(data.key ?? data.label);
        if (!key) throw new AppError('No se pudo generar una clave válida para el atributo.', 400);

        const existing = await this.repo.findByKey(key);
        if (existing) throw new AppError('Ya existe un atributo con esa clave.', 400);

        return this.repo.create({ ...data, key, values: this.normalizeValues(data.values) });
    }

    async updateAttribute(id: string, data: Partial<IAttribute> & { values?: AttributeValueInput[] }) {
        const current = await this.repo.findById(id);
        if (!current) throw new AppError('Atributo no encontrado.', 404);

        // La clave es inmutable: los productos la guardan como referencia.
        const { key: _ignored, ...rest } = data as Partial<IAttribute> & { key?: string };
        const patch: Partial<IAttribute> = { ...rest };
        if (data.values) patch.values = this.normalizeValues(data.values) as IAttribute['values'];

        const updated = await this.repo.update(id, patch);
        if (!updated) throw new AppError('Atributo no encontrado.', 404);
        return updated;
    }

    async deleteAttribute(id: string) {
        const current = await this.repo.findById(id);
        if (!current) throw new AppError('Atributo no encontrado.', 404);

        const usedBy = await this.repo.countActiveCategoriesUsing(id);
        if (usedBy > 0) {
            throw new AppError(
                `No se puede eliminar el atributo porque está asignado a ${usedBy} categoría(s). Quítelo de esas categorías primero.`,
                400
            );
        }
        await this.repo.softDelete(id);
        return { ok: true };
    }
}
