"use server";

import getToken from "@/auth/token";
import { SpecificationSchema } from "@/features/product/schemas/product.schema";
import type { ProductAttributeDetail } from "@/features/product/schemas/product.schema";
import type { Variant, Specification } from "@/features/product/schemas/product.schema";
import { revalidateCatalog } from "@/features/product/catalog-cache";

type ActionStateType = {
    errors: string[];
    success: string;
};

export async function createProduct(prevState: ActionStateType, formData: FormData) {

    const hasVariantsError = formData.get("variants_error") === "true";
    if (hasVariantsError) {
        return {
            errors: ["No se puede guardar el producto porque existen variantes con errores de configuración."],
            success: ""
        };
    }

    // 1. Atributos Planos (Filtros Rápidos)
    const atributosString = formData.get('atributos') as string;
    let atributos: Record<string, string> = {};
    if (atributosString) {
        try {
            atributos = JSON.parse(atributosString);
        } catch (error) {
            console.error("Error en createProduct Action (atributos):", error);
            return { errors: ["Error al procesar atributos. Formato JSON inválido."], success: "" };
        }
    }

    // 1b. Atributos Detalle (Metadata, Iconos y Destaques Visuales) - NUEVO
    const atributosDetalleString = formData.get('atributosDetalle') as string;
    let atributosDetalle: Record<string, ProductAttributeDetail> = {};
    if (atributosDetalleString) {
        try {
            atributosDetalle = JSON.parse(atributosDetalleString);
        } catch (error) {
            console.error("Error en createProduct Action (atributosDetalle):", error);
            return { errors: ["Error al procesar detalles de atributos visuales."], success: "" };
        }
    }

    // 2. Especificaciones
    const OwlsString = formData.get('especificaciones') as string;
    let especificaciones: Specification[] = [];
    if (OwlsString) {
        try {
            especificaciones = SpecificationSchema.array().parse(JSON.parse(OwlsString));
        } catch (error) {
            console.error("Error en createProduct Action (especificaciones):", error);
            return { errors: ["Las especificaciones son inválidas."], success: "" };
        }
    }

    // 3. Variantes
    const variantsRawString = formData.get("variants") as string;
    const rawVariants: Variant[] = variantsRawString ? JSON.parse(variantsRawString) : [];
    const cleanedVariants = rawVariants.map((variant: Variant) => {
        const filteredAttributes: Record<string, string> = {};
        Object.entries(variant.atributos).forEach(([key, value]) => {
            if (value.trim() !== "") filteredAttributes[key] = value;
        });
        return { ...variant, atributos: filteredAttributes };
    });

    // 4. Captura de Colecciones del Sistema y Etiquetas
    const systemCollectionsRaw = formData.get("systemCollections") as string;
    const systemCollectionsIds: string[] = systemCollectionsRaw ? JSON.parse(systemCollectionsRaw) : [];

    const tagsRaw = formData.get('tags') as string;
    const tags: string[] = tagsRaw ? JSON.parse(tagsRaw) : [];

    // 5. Dimensiones Logísticas
    const dimLength = formData.get('dimensions.length') as string;
    const dimWidth = formData.get('dimensions.width') as string;
    const dimHeight = formData.get('dimensions.height') as string;
    const dimensions = dimLength || dimWidth || dimHeight ? {
        length: dimLength ? Number(dimLength) : 0,
        width: dimWidth ? Number(dimWidth) : 0,
        height: dimHeight ? Number(dimHeight) : 0,
    } : undefined;

    const complementarios = formData.getAll('complementarios') as string[];
    const precioCompString = formData.get('precioComparativo') as string;

    const productData = {
        nombre: formData.get('nombre'),
        descripcion: formData.get('descripcion'),
        precio: Number(formData.get('precio')),
        precioComparativo: precioCompString && precioCompString.trim() !== '' ? Number(precioCompString) : undefined,
        costo: Number(formData.get('costo')),
        stock: Number(formData.get('stock')),
        categoria: formData.get('categoria'),
        brand: formData.get('brand') || undefined,
        line: formData.get('line') || undefined,
        sku: formData.get('sku') || undefined,
        barcode: formData.get('barcode') || undefined,
        imagenes: formData.getAll('imagenes[]') as string[],
        atributos,
        atributosDetalle, // Inyección tipada
        especificaciones,
        variants: cleanedVariants,
        complementarios,
        isActive: formData.get('isActive') === 'true',
        diasEnvio: formData.get('diasEnvio') ? Number(formData.get('diasEnvio')) : undefined,
        tags,
        weight: formData.get('weight') ? Number(formData.get('weight')) : undefined,
        dimensions,
        metaTitle: formData.get('metaTitle') || undefined,
        metaDescription: formData.get('metaDescription') || undefined,
        collections: systemCollectionsIds,
    };

    // 6. Enviar al Backend vía POST
    try {
        const token = await getToken();
        const response = await fetch(`${process.env.API_URL}/products/v3`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(productData)
        });

        const json = await response.json();
        if (!response.ok) {
            return { errors: [json.message || "Error al crear el producto."], success: "" };
        }

        revalidateCatalog();
        return { errors: [], success: "Producto creado exitosamente" };

    } catch (error) {
        console.error("Error en createProduct Action de red:", error);
        return { errors: ["Error de conexión con el servidor."], success: "" };
    }
}