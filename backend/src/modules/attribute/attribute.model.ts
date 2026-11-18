// File: backend/src/modules/attribute/attribute.model.ts
// Definición global de un atributo (Color, Talla...). Se comparte entre categorías.
import mongoose, { Schema, Document } from 'mongoose';

export type AttributeType = 'select' | 'color';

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

const attributeSchema = new Schema<IAttribute>(
    {
        key: { type: String, required: true, trim: true, lowercase: true },
        label: { type: String, required: true, trim: true },
        type: { type: String, enum: ['select', 'color'], default: 'select' },
        isFilterable: { type: Boolean, default: true },
        isVariant: { type: Boolean, default: false },
        icon: { type: String, default: null },
        values: { type: [attributeValueSchema], default: [] },
        deletedAt: { type: Date, default: null, index: true },
    },
    { timestamps: true }
);

// Una sola clave activa por atributo
attributeSchema.index({ key: 1, deletedAt: 1 }, { unique: true });

const Attribute = mongoose.model<IAttribute>('Attribute', attributeSchema);
export default Attribute;
