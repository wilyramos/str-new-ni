// src/schemas/cart.schema.ts
// Contrato del carrito de compras (items con producto y variante).
import { z } from 'zod';
import { ProductSchema } from '@/features/product/schemas/product.schema';

export const VariantCartSchema = z.object({
    _id: z.string(),
    nombre: z.string().optional(),
    precio: z.number().optional(),
    atributos: z.record(z.string()).default({}),
    stock: z.number().min(0).optional(),
    imagenes: z.array(z.string()).optional(),
});

export type VariantCart = z.infer<typeof VariantCartSchema>;

export const CartItemSchema = ProductSchema.pick({
    _id: true,
    nombre: true,
    precio: true,
    imagenes: true,
    stock: true,
    slug: true,
}).extend({
    cantidad: z.number().min(1, { message: 'La cantidad debe ser al menos 1' }),
    subtotal: z.number().min(0, { message: 'El subtotal debe ser al menos 0' }),
    variant: VariantCartSchema.optional(),
});

export type CartItem = z.infer<typeof CartItemSchema>;

export const CartSchema = z.object({
    cart: z.array(CartItemSchema),
    total: z.number(),
});

export type Cart = z.infer<typeof CartSchema>;
