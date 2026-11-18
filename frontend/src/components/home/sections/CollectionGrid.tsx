// File: frontend/components/home/layouts/CollectionGrid.tsx

import { CollectionProduct } from "@/features/collection/schemas/collection.schema";
import ProductCard from "@/features/product/components/product/ProductCard";
import type { Product } from "@/features/product/schemas/product.schema";

interface Props {
    products: CollectionProduct[];
}

// CollectionProduct → Product (cast mínimo para compatibilidad)
function toApiProduct(p: CollectionProduct): Product {
    return {
        _id: p._id,
        nombre: p.nombre,
        slug: p.slug,
        precio: p.precio,
        precioComparativo: p.precioComparativo ?? undefined,
        imagenes: p.imagenes,
        stock: p.stock ?? 0,
        categoria: p.categoria,
        isActive: true,
        rating: 0,
        numReviews: 0,
        brand: p.brand,
        atributos: p.atributos ?? {},
    } as Product;
}
export default function CollectionGrid({ products }: Props) {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
            {products.map((product) => (
                <ProductCard key={product._id} product={toApiProduct(product)} />
            ))}
        </div>
    );
}