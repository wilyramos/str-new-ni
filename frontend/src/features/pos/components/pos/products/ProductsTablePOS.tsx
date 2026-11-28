import type { ProductsPage } from "@/features/product/schemas/product.schema";
import Link from "next/link";
import Image from "next/image";
import { XCircle, Star } from "lucide-react";

export default function ProductsTablePOS({ products }: { products?: ProductsPage | null }) {

    if (!products || products.products.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-text-tertiary text-sm">No se encontraron productos.</p>
            </div>
        );
    }
    return (
        <div className="overflow-x-auto text-sm">
            <table className="min-w-full divide-y divide-border-primary">
                <thead className="bg-brand-secondary-light">
                    <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">Producto</th>
                        <th className="px-4 py-2 hidden md:table-cell text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">SKU</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">Precio</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">Stock</th>
                        <th className="px-4 py-2 hidden md:table-cell text-center text-xs font-medium text-text-tertiary uppercase tracking-wider">Activo</th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-text-tertiary uppercase tracking-wider">Nuevo</th>
                        <th className="px-4 py-2 hidden md:table-cell text-center text-xs font-medium text-text-tertiary uppercase tracking-wider">Destacado</th>
                    </tr>
                </thead>
                <tbody className="bg-surface-primary divide-y divide-border-secondary">
                    {products.products.map((product) => (
                        <tr key={product._id} className="hover:bg-brand-secondary-light transition-colors">
                            {/* Producto con imagen + nombre */}
                            <td className="px-4 py-3 whitespace-nowrap">
                                <Link
                                    href={`/pos/productos/${product._id}`}
                                    className="flex items-center gap-3 text-text-secondary hover:text-status-info transition-colors"
                                >
                                    <Image
                                        src={product.imagenes?.[0] || "/logogophone.png"}
                                        alt={product.nombre}
                                        width={40}
                                        height={40}
                                        className="rounded border object-cover"
                                        unoptimized
                                    />
                                    <div>
                                        <p className="font-medium truncate max-w-xs">{product.nombre}</p>
                                        <p className="text-xs text-text-tertiary">ID: {product._id.slice(-6)}</p>
                                    </div>
                                </Link>
                            </td>

                            {/* SKU */}
                            <td className="px-4 py-2 hidden md:table-cell uppercase text-text-tertiary">{product.sku}</td>

                            {/* Precio */}
                            <td className="px-4 py-2 font-medium text-text-secondary">S/ {product.precio?.toFixed(2)}</td>

                            {/* Stock */}
                            <td className="px-4 py-2">
                                <span
                                    className={`px-2 py-1 text-xs rounded-full ${product.stock ?? 0 > 0
                                        ? "bg-status-success-light text-status-success-text"
                                        : "bg-status-error-light text-status-error"
                                        }`}
                                >
                                    {product.stock}
                                </span>
                            </td>

                            {/* Activo */}
                            <td className="px-4 py-2 hidden md:table-cell text-center">
                                {product.isActive ? (
                                    <span className="px-2 py-1 text-xs rounded-full bg-status-success-light text-status-success-text">Activo</span>
                                ) : (
                                    <span className="px-2 py-1 text-xs rounded-full bg-status-error-light text-status-error">Inactivo</span>
                                )}
                            </td>

                            {/* Nuevo */}
                            <td className="px-4 py-2 text-center">
                                {product.esNuevo ? (
                                    <span className="px-2 py-1 text-xs rounded-full bg-status-info-light text-status-info">Nuevo</span>
                                ) : (
                                    <span className="px-2 py-1 text-xs rounded-full bg-surface-secondary text-text-tertiary">—</span>
                                )}
                            </td>

                            {/* Destacado */}
                            <td className="px-4 py-2 hidden md:table-cell text-center">
                                {product.esDestacado ? (
                                    <Star className="text-status-warning-text fill-status-warning h-4 w-4 mx-auto" />
                                ) : (
                                    <XCircle className="text-text-tertiary h-4 w-4 mx-auto" />
                                )}
                            </td>

                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}