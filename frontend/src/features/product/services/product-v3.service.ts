// File: frontend/src/services/product-v3.service.ts
// Servicio único de productos para lecturas de personal (POS, lote, búsqueda admin)
// y lecturas por ID. Consume /products/v3.
import { z } from "zod";
import { HttpClient, apiHttpClient } from "@/lib/http-client";
import { ApiResponseSchema } from "@/schemas/common";
import {
  ProductSchema,
  AdminProductSearchResponseSchema,
  type Product,
  type ProductSearchResult,
} from "@/features/product/schemas/product.schema";

const ProductListSchema = z.array(ProductSchema);

export class ProductService {
  constructor(private readonly http: HttpClient) {}

  async getById(id: string, token?: string): Promise<Product> {
    const response = await this.http.get<unknown>(`/products/v3/${id}`, { token });
    return (response as { data: Product }).data;
  }

  // Lote: solo personal. Si falla (p. ej. cliente en favoritos), pide cada producto por ID.
  async getByIds(ids: string[], token?: string): Promise<Product[]> {
    if (ids.length === 0) return [];

    try {
      const response = await this.http.post<unknown>(`/products/v3/batch`, { ids }, { token });
      return (response as { data: Product[] }).data;
    } catch {
      const settles = await Promise.allSettled(ids.map((id) => this.getById(id)));
      return settles
        .filter((r): r is PromiseFulfilledResult<Product> => r.status === "fulfilled")
        .map((r) => r.value);
    }
  }

  // POS: búsqueda rápida (cacheada 1 minuto)
  async getPosProducts(query = "", token?: string): Promise<Product[]> {
    const params = new URLSearchParams({ q: query.trim() });
    const response = await this.http.get<unknown>(`/products/v3/pos?${params.toString()}`, {
      token,
      next: { tags: ["pos-products"], revalidate: 60 },
    });
    const parsed = ProductListSchema.safeParse(ApiResponseSchema(z.unknown()).parse(response).data);
    return parsed.success ? parsed.data : [];
  }

  // Búsqueda de personal (tiene en cuenta SKU, código de barras y variantes)
  async searchStaff(query: string, token?: string): Promise<Product[]> {
    const params = new URLSearchParams({ q: query.trim() });
    const response = await this.http.get<unknown>(`/products/v3/staff/search?${params.toString()}`, {
      token,
      cache: "no-store",
    });
    const parsed = ProductListSchema.safeParse(ApiResponseSchema(z.unknown()).parse(response).data);
    return parsed.success ? parsed.data : [];
  }

  async searchForAdmin(query: string, limit = 10, token?: string): Promise<ProductSearchResult[]> {
    const params = new URLSearchParams({ q: query.trim(), limit: limit.toString() });
    const response = await this.http.get<unknown>(`/products/v3/admin/search?${params.toString()}`, {
      token,
      cache: "no-store",
    });
    return AdminProductSearchResponseSchema.parse(response).data;
  }
}

export const productService = new ProductService(apiHttpClient);
