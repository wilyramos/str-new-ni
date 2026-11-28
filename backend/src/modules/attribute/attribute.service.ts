// File: backend/src/modules/attribute/attribute.service.ts
import { AppError } from '../../utils/app-error';
import { AttributeType, IAttribute, IAttributeValue, ISizeGuide } from './attribute.model';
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

/**
 * Deja la guía coherente con el atributo: solo los de tipo "size" la conservan, y solo con filas
 * de valores que existen (en el orden de los valores). Lanza 400 si una fila usa un valor desconocido.
 */
export function normalizeSizeGuide(
    type: AttributeType,
    values: IAttributeValue[],
    guide: ISizeGuide | null | undefined,
    { strict }: { strict: boolean }
): ISizeGuide | null {
    if (type !== 'size' || !guide || guide.columns.length === 0) return null;
    const known = new Set(values.map((v) => v.key));
    if (strict) {
        const unknown = guide.rows.find((r) => !known.has(r.value));
        if (unknown) throw new AppError(`La guía de tallas incluye "${unknown.value}", que no es un valor del atributo.`, 400);
    }
    const byValue = new Map(guide.rows.filter((r) => known.has(r.value)).map((r) => [r.value, r]));
    const rows = values.filter((v) => byValue.has(v.key)).map((v) => byValue.get(v.key)!);
    return { columns: guide.columns, rows, howToMeasure: guide.howToMeasure ?? '' };
}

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
        type?: AttributeType;
        isFilterable?: boolean;
        isVariant?: boolean;
        icon?: string | null;
        values: AttributeValueInput[];
        sizeGuide?: ISizeGuide | null;
    }) {
        const key = slugify(data.key ?? data.label);
        if (!key) throw new AppError('No se pudo generar una clave válida para el atributo.', 400);

        const existing = await this.repo.findByKey(key);
        if (existing) throw new AppError('Ya existe un atributo con esa clave.', 400);

        const values = this.normalizeValues(data.values);
        const sizeGuide = normalizeSizeGuide(data.type ?? 'select', values, data.sizeGuide, { strict: true });
        return this.repo.create({ ...data, key, values, sizeGuide });
    }

    async updateAttribute(id: string, data: Partial<IAttribute> & { values?: AttributeValueInput[] }) {
        const current = await this.repo.findById(id);
        if (!current) throw new AppError('Atributo no encontrado.', 404);

        // La clave es inmutable: los productos la guardan como referencia.
        const { key: _ignored, ...rest } = data as Partial<IAttribute> & { key?: string };
        const patch: Partial<IAttribute> = { ...rest };
        if (data.values) patch.values = this.normalizeValues(data.values) as IAttribute['values'];

        // La guía se recalcula si cambia el tipo, los valores o la propia guía: un valor borrado
        // desaparece de la guía; una fila nueva debe corresponder a un valor existente.
        if (data.sizeGuide !== undefined || data.values || data.type) {
            const type = (data.type ?? current.type) as AttributeType;
            const values = (patch.values ?? current.values) as IAttributeValue[];
            const guide = data.sizeGuide !== undefined ? data.sizeGuide : current.sizeGuide;
            patch.sizeGuide = normalizeSizeGuide(type, values, guide, { strict: data.sizeGuide !== undefined });
        }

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
