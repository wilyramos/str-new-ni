// File: backend/src/modules/product/product.dto.test.ts
import { describe, expect, it } from 'vitest';
import { CreateProductSchema, UpdateProductSchema } from './product.dto';

const CAT = '65f000000000000000000001';

const validCreate = {
    body: {
        nombre: 'Polo básico',
        precio: 49.9,
        costo: 20,
        stock: 5,
        categoria: CAT,
        imagenes: ['https://res.cloudinary.com/demo/image/upload/polo.webp'],
        atributos: { color: 'rojo' },
        atributosDetalle: { color: { value: 'rojo', isFeatured: true } },
        especificaciones: [{ key: 'Material', value: 'Algodón' }],
        variants: [{ atributos: { talla: 'M' }, stock: 2, imagenes: [] }],
        complementarios: [],
        tags: ['basico'],
        collections: [],
    },
};

describe('CreateProductSchema', () => {
    it('acepta un payload completo del formulario', () => {
        const r = CreateProductSchema.safeParse(validCreate);
        expect(r.success).toBe(true);
    });

    it('exige nombre y categoría válida', () => {
        expect(CreateProductSchema.safeParse({ body: { ...validCreate.body, nombre: '' } }).success).toBe(false);
        expect(CreateProductSchema.safeParse({ body: { ...validCreate.body, categoria: 'no-id' } }).success).toBe(false);
    });

    it('rechaza precios negativos y URLs de imagen inválidas', () => {
        expect(CreateProductSchema.safeParse({ body: { ...validCreate.body, precio: -1 } }).success).toBe(false);
        expect(CreateProductSchema.safeParse({ body: { ...validCreate.body, imagenes: ['no-es-url'] } }).success).toBe(false);
    });

    it('rechaza claves de especificación duplicadas', () => {
        const dup = { ...validCreate.body, especificaciones: [{ key: 'Peso', value: '1' }, { key: 'peso', value: '2' }] };
        expect(CreateProductSchema.safeParse({ body: dup }).success).toBe(false);
    });

    it('elimina campos desconocidos', () => {
        const r = CreateProductSchema.parse({ body: { ...validCreate.body, campoInventado: 'x' } });
        expect((r.body as any).campoInventado).toBeUndefined();
    });
});

describe('UpdateProductSchema', () => {
    it('acepta una edición parcial con id en la ruta', () => {
        const r = UpdateProductSchema.safeParse({ params: { id: CAT }, body: { precio: 10 } });
        expect(r.success).toBe(true);
    });

    it('no pone valores por defecto en campos ausentes (no reinicia isActive ni colecciones)', () => {
        const r = UpdateProductSchema.parse({ params: { id: CAT }, body: { precio: 10 } });
        expect(r.body).toEqual({ precio: 10 });
    });

    it('valida el id de la ruta', () => {
        expect(UpdateProductSchema.safeParse({ params: { id: 'abc' }, body: {} }).success).toBe(false);
    });
});
