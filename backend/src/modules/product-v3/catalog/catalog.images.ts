// backend/src/modules/product-v3/catalog/catalog.images.ts
// Cambia las imágenes del producto por las de la variante que coincide con los filtros.

export function processProductImages(rawProducts: any[], activeFilters: Record<string, any>): any[] {
    return rawProducts.map((product: any) => {
        // Si no hay filtros activos o el producto no tiene variantes, retornar tal cual
        if (!activeFilters || Object.keys(activeFilters).length === 0 || !product.variants || product.variants.length === 0) {
            return product;
        }

        // Buscar una variante que coincida con al menos uno de los atributos filtrados
        const matchedVariant = product.variants.find((variant: any) => {
            if (!variant.atributos) return false;

            return Object.keys(activeFilters).some((filterKey) => {
                const variantAttrValue = variant.atributos instanceof Map
                    ? variant.atributos.get(filterKey)
                    : variant.atributos[filterKey];

                const queryValues = Array.isArray(activeFilters[filterKey])
                    ? activeFilters[filterKey]
                    : [activeFilters[filterKey]];

                return variantAttrValue && queryValues.includes(variantAttrValue);
            });
        });

        // Si encontramos una variante con imágenes específicas, las ponemos al principio
        if (matchedVariant && matchedVariant.imagenes && matchedVariant.imagenes.length > 0) {
            const mainImages = product.imagenes || [];
            const variantImages = matchedVariant.imagenes;
            // Evitar duplicados si la imagen de la variante ya estaba en las principales
            const uniqueMainImages = mainImages.filter((img: string) => !variantImages.includes(img));

            return {
                ...product,
                imagenes: [...variantImages, ...uniqueMainImages],
                matchedVariantId: matchedVariant._id
            };
        }

        return product;
    });
}
