// File: frontend/components/product/ProductGridMini.tsx
"use client";

import ProductCardCompact from "@/features/product/components/product/ProductCardCompact";
import type { Product } from "@/features/product/schemas/product.schema";

interface ProductGridMiniProps {
    products: Product[];
}

export default function ProductGridMini({ products }: ProductGridMiniProps) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => (
                <div
                    key={product.slug}
                    className="border border-border-primary rounded-[var(--radius-md)] hover:border-border-strong transition-colors duration-300 overflow-hidden bg-surface-primary"
                >
                    <ProductCardCompact product={product} />
                </div>
            ))}
        </div>
    );
}