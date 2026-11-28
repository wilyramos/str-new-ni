import { z } from 'zod';
import { CategoryBaseSchema } from '@/features/category/schemas/category.schema';



/* ============================================================
   PRODUCTOS Y VARIANTES
============================================================ */
// ---------- Esquemas base ----------




// ---------- Dimensiones ----------

// ---------- Variantes ----------

// ---------- Producto base ----------

// ---------- Create & Update ----------

// ---------- API Response ----------





// ---------- Tipos inferidos ----------



// ---------- Listas y Respuestas ----------







/* ============================================================
   🏷️ MARCAS Y FILTROS
============================================================ */

// 1. Schema para Marca dentro del filtro

// 2. Schema para Categoría dentro del filtro

// 3. Schema para Atributos Dinámicos (ej: Color, Memoria)

// 4. Schema para Precio (Mongo lo devuelve como array de 1 elemento)

// 5. Schema PRINCIPAL de Filtros (El objeto contenedor)



/* ============================================================
   RESPUESTA FINAL DE LA API CON FILTROS
============================================================ */




// Corrección: Mantenemos el nombre nativo 'collections' en lugar de renombrarlo a systemCollections



/* ============================================================
   🧾 TIPOS GENERALES
============================================================ */



// CARTA Y ITEMS DE CARRITO






/* **********************************************
*************************************************





END END END 





*************************************************
******************************************
*/

// CART












// Create product schema

// Response API



// image 

export const ImageSchemaResponse = z.object({
    images: z.array(z.string()),
})







export type Category = z.infer<typeof CategoryBaseSchema>




// ORDER


//Enums 

export const OrderStatusEnum = z.enum(['PENDIENTE', 'PROCESANDO', 'ENVIADO', 'ENTREGADO', 'CANCELADO', 'pending', 'approved', 'rejected', 'refunded', 'canceled', 'awaiting_payment']);
export type OrderStatusEnum = z.infer<typeof OrderStatusEnum>;

// Dirección de envío
// export const ShippingAddressSchema = z.object({
//     departamento: z.string(),
//     provincia: z.string(),
//     distrito: z.string(),
//     direccion: z.string(),
//     numero: z.string().optional(),
//     piso: z.string().optional(),
//     referencia: z.string().optional(),
// });

// export type ShippingAddress = z.infer<typeof ShippingAddressSchema>;


// Producto que se está pidiendo (solo se envía el ID)
// export const OrderItemSchema = z.object({
//     productId: z.string().min(1, { message: 'El ID del producto es obligatorio' }),
//     quantity: z.number().min(1, { message: 'La cantidad debe ser al menos 1' }),
//     price: z.number().min(0, { message: 'El precio debe ser al menos 0' }),
// });

// export const statusHistorySchema = z.object({
//     status: OrderStatusEnum,
//     changedAt: z.string().datetime().default(() => new Date().toISOString()),
// });


// // Creación de la orden
// export const CreateOrderSchema = z.object({
//     // items: z.array(OrderItemSchema).min(1, { message: 'Debe haber al menos un producto en la orden' }),
//     subtotal: z.number().nonnegative(),
//     shippingCost: z.number().nonnegative(),
//     totalPrice: z.number().nonnegative(),
//     shippingAddress: ShippingAddressSchema,
//     status: OrderStatusEnum.default('PENDIENTE').optional(),
//     shippingMethod: z.string().optional(),
//     notes: z.string().optional(),
//     paymentStatus: PaymentStatusEnum.or(z.string()).default('PENDIENTE').optional(),
// });

// Respuesta de la orden populada

// item de la orden


// Item de la orden
/* ============================
   ENUMS (igual que backend)
============================ */
export const OrderStatus = z.enum([
    "awaiting_payment",
    "processing",
    "shipped",
    "delivered",
    "canceled",
    "paid_but_out_of_stock"
]);

export const PaymentStatus = z.enum([
    "pending",
    "approved",
    "rejected",
    "refunded",
]);

/* ============================
   SUBSCHEMAS
============================ */

// Dirección de envío
export const ShippingAddressSchema = z.object({
    departamento: z.string().min(1, "El departamento es requerido"),
    provincia: z.string().min(1, "La provincia es requerida"),
    distrito: z.string().min(1, "El distrito es requerido"),
    direccion: z.string().min(1, "La dirección es requerida"),
    numero: z.string().optional(),
    pisoDpto: z.string().optional(),
    referencia: z.string().optional(),
});


export const OrderItemSchema = z.object({
    productId: z.string().min(1, "El producto es requerido"),
    variantId: z.string().optional(),
    variantAttributes: z.record(z.string()).optional(),
    quantity: z.number().positive("La cantidad debe ser mayor a 0"),
    price: z.number().nonnegative("El precio no puede ser negativo"),
    nombre: z.string().optional(),
    imagen: z.string().url().optional(),
});

// Información de pago
export const PaymentInfoSchema = z.object({
    provider: z.string().min(1, "El proveedor es requerido"), // Ej: 'CULQI'
    method: z.string().optional(), // Ej: 'visa', 'yape'
    transactionId: z.string().optional(),
    status: PaymentStatus.default("pending"),
    rawResponse: z.any().optional(),
});

// Historial de estados
export const StatusHistorySchema = z.object({
    status: OrderStatus,
    changedAt: z.string().or(z.date()), // fecha como string o Date
});

/* ============================
   REQUEST SCHEMAS
============================ */

// Crear orden
export const CreateOrderSchema = z.object({
    items: z.array(OrderItemSchema).min(1, "Debe haber al menos un producto"),
    subtotal: z.number().nonnegative(),
    shippingCost: z.number().nonnegative().default(0),
    totalPrice: z.number().nonnegative(),
    currency: z.string().default("PEN"),
    shippingAddress: ShippingAddressSchema,
    payment: PaymentInfoSchema,
});

// ======= SALES ======= //


// Estado de la venta

// Métodos de pago en POS

// **** REPORT ORDERS

export const OrdersSummarySchema = z.object({
    grossSales: z.number().min(0).optional(),
    netSales: z.number().min(0).optional(),
    numberOrders: z.number().min(0).optional(),
    numberOrdersPagadas: z.number().min(0).optional(),
    numberOrdersPendientes: z.number().min(0).optional(),
    numberOrdersCanceladas: z.number().min(0).optional(),
    totalUnitsSold: z.number().min(0).optional(),
    margin: z.number().min(0).optional(),
    marginRate: z.string().min(0).optional(),
    avgPaidOrderValue: z.number().min(0).optional(),
});

export const OrdersOverTimeSchema = z.object({
    date: z.string().min(10).max(10),
    totalSales: z.number().min(0),
    numberOfOrders: z.number().min(0),
});

export const OrdersByStatusSchema = z.object({
    status: z.string(),
    numberOfOrders: z.number().min(0),
});

export const OrdersByCitySchema = z.object({
    department: z.string(),
    numberOfOrders: z.number().min(0),
    totalSales: z.number().min(0),
});

export type TOrdersSummary = z.infer<typeof OrdersSummarySchema>;
export type TOrdersOverTime = z.infer<typeof OrdersOverTimeSchema>;
export type TOrdersByStatus = z.infer<typeof OrdersByStatusSchema>;
export type TOrdersByCity = z.infer<typeof OrdersByCitySchema>;


//  ***** Purchases  *****






// ---------- COMPRA ----------

// ---------- COMPRA ----------

// ---------- INPUTS ----------


// ---------- API  ---------- 


// ---------- TYPESCRIPT TYPES ----------

// TODO: DADOQ que hay cassos donde tiene que venir populado y no. manejar un schemas robustos y adecuada.
