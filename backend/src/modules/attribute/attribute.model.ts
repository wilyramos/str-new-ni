// File: backend/src/modules/attribute/attribute.model.ts
// Definición global de un atributo (Color, Talla...). Se comparte entre categorías.
import mongoose, { Schema, Document } from 'mongoose';

export const ATTRIBUTE_TYPES = ['select', 'color', 'size'] as const;
export type AttributeType = (typeof ATTRIBUTE_TYPES)[number];

/**
 * Guía de tallas (solo atributos de tipo "size"): tabla de equivalencias y medidas.
 * columns: encabezados libres ("Internacional", "EU", "UK", "Pecho (cm)"...).
 * rows: una fila por valor del atributo (value = clave del valor) con una celda por columna.
 */
export interface ISizeGuide {
    columns: string[];
    rows: { value: string; cells: string[] }[];
    howToMeasure?: string;
}

export interface IAttributeValue {
    key: string;            // slug estable: es lo que guardan los productos
    label: string;          // texto para mostrar (conserva mayúsculas)
    colorHex?: string | null;
}

export interface IAttribute extends Document {
    key: string;            // slug estable e inmutable
    label: string;
    type: AttributeType;
    isFilterable: boolean;  // se expone como filtro en el catálogo
    isVariant: boolean;     // define variantes del producto (ej: talla, color)
    icon?: string | null;
    values: IAttributeValue[];
    sizeGuide?: ISizeGuide | null;
    deletedAt?: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
}

const attributeValueSchema = new Schema<IAttributeValue>(
    {
        key: { type: String, required: true, trim: true, lowercase: true },
        label: { type: String, required: true, trim: true },
        colorHex: { type: String, trim: true, default: null },
    },
    { _id: false }
);

const sizeGuideSchema = new Schema<ISizeGuide>(
    {
        columns: { type: [String], default: [] },
        rows: { type: [{ _id: false, value: { type: String, trim: true }, cells: { type: [String], default: [] } }], default: [] },
        howToMeasure: { type: String, trim: true, default: '' },
    },
    { _id: false }
);

const attributeSchema = new Schema<IAttribute>(
    {
        key: { type: String, required: true, trim: true, lowercase: true },
        label: { type: String, required: true, trim: true },
        type: { type: String, enum: ATTRIBUTE_TYPES, default: 'select' },
        isFilterable: { type: Boolean, default: true },
        isVariant: { type: Boolean, default: false },
        icon: { type: String, default: null },
        values: { type: [attributeValueSchema], default: [] },
        sizeGuide: { type: sizeGuideSchema, default: null },
        deletedAt: { type: Date, default: null, index: true },
    },
    { timestamps: true }
);

// Una sola clave activa por atributo
attributeSchema.index({ key: 1, deletedAt: 1 }, { unique: true });

const Attribute = mongoose.model<IAttribute>('Attribute', attributeSchema);
export default Attribute;
