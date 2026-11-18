import "server-only";
import { cache } from "react";
import getToken from "@/auth/token";
import { ProductSchema, ProductsSchema, ProductsPageSchema, ProductsPageWithFiltersSchema, ProductSlugListSchema, CatalogResponseSchema, type CatalogResponse } from "@/features/product/schemas/product.schema";

// Lecturas públicas de catálogo, tienda y colecciones (consumen /products/v3 y /catalog/v3).
// new



export const getProduct = async (id: string) => {
    const token = await getToken();
    const url = `${process.env.API_URL}/products/v3/admin/${id}`;

    const req = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const json = await req.json();
    if (!req.ok) {
        return null;
    }

    const product = ProductSchema.parse(json);
    return product;
};

export const GetProductsBySlug = async (slug: string) => {
    const url = `${process.env.API_URL}/products/v3/slug/${slug}`;

    const req = await fetch(url, {
    });

    if (!req.ok) {
        return null;
    }

    const json = await req.json();
    // console.log("Producto obtenido por slug:", json);
    const product = ProductSchema.parse(json);
    return product;
};

type GetProductsByFilterParams = {
    page: number;
    limit: number;
    category?: string;
    priceRange?: string;
    query?: string;
    sort?: string;
    compatibilidad?: string;
    atributos?: Record<string, string[]>; // Nuevos filtros dinámicos
};

export const getProductsByFilter = async ({
    page,
    limit,
    category = "",
    priceRange = "",
    query = "",
    sort = "",
    atributos = {}
}: GetProductsByFilterParams) => {
    const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        category,
        priceRange,
        query,
        sort,
    });

    // Agregar los atributos dinámicos al query string
    for (const [key, value] of Object.entries(atributos)) {
        if (value) {
            // Asegura que sea string[]
            const valuesArray = Array.isArray(value) ? value : [value];
            params.append(`atributos[${key}]`, valuesArray.join(","));
        }
    }


    const url = `${process.env.API_URL}/products/v3/filter?${params.toString()}`;

    const req = await fetch(url, {
        method: "GET",
    });

    if (!req.ok) {
        return null;
    }

    const json = await req.json();
    const products = ProductsPageSchema.parse(json);
    return products;
};

export const searchProducts = async ({ query, page, limit }: {
    query: string;
    page?: number;
    limit?: number;
}) => {
    // console.log("seeding")
    const url = `${process.env.API_URL}/products/v3/search?query=${encodeURIComponent(query)}&page=${page}&limit=${limit}`;
    const req = await fetch(url, {
        method: 'GET'
    });

    if (!req.ok) {
        return null;
    }

    const json = await req.json();
    const products = ProductsPageSchema.parse(json);
    return products;
}

type GetProductListParams = {
    q?: string;
};

type GetProductsMainPageParams = {
    page: number;
    limit?: number;
    query?: string;
    category?: string;
    priceRange?: string;
    sort?: string;
    [key: string]: string | number | undefined; // Para atributos dinámicos
};

export const getProductsMainPage = async ({
    page,
    limit,
    query,
    category,
    priceRange,
    sort,
    ...rest // Atributos dinámicos
}: GetProductsMainPageParams) => {
    const params = new URLSearchParams({
        page: page.toString(),
        limit: limit?.toString() || "24",
        query: query || "",
        category: category || "",
        priceRange: priceRange || "",
        sort: sort || "",
        ...rest as Record<string, string> // Asegura que rest sea del tipo correcto
    });

    const url = `${process.env.API_URL}/products/v3/mainpage?${params.toString()}`;
    const req = await fetch(url, {
        method: 'GET',
    });

    if (!req.ok) {
        return null;
    }

    // timeout de 10 segundos
    const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Request timed out")), 10000)
    );
    await Promise.race([req, timeout]);

    const json = await req.json();

    const products = ProductsPageWithFiltersSchema.parse(json);
    return products;
};

type GetOffersParams = {
    page?: number;
    limit?: number;
};

// Usamos 'cache' para deduplicar requests si se llama varias veces en el layout/page
export const getOffers = cache(async ({ page = 1, limit = 12 }: GetOffersParams = {}) => {
    try {
        const params = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
        });

        const url = `${process.env.API_URL}/products/v3/offers/all?${params.toString()}`;

        const req = await fetch(url, {
            method: 'GET',
            // Estrategia de Caché:
            // next: { revalidate: 3600 } -> Actualiza las ofertas cada 1 hora.
            // cache: 'no-store' -> Úsalo si el stock vuela muy rápido y necesitas tiempo real absoluto.
            next: { revalidate: 3600 }
        });

        if (!req.ok) {
            console.error(`Error fetching offers: ${req.status}`);
            return null;
        }

        const json = await req.json();

        // Validamos con Zod. 
        // Aunque el endpoint de ofertas quizás no devuelva "filtros" complejos, 
        // la estructura paginada (products, totalPages, etc.) es compatible con este esquema.
        const result = ProductsPageWithFiltersSchema.parse(json);
        return result;

    } catch (error) {
        console.error("Error en servicio getOffers:", error);
        return null;
    }
});

export const getAllProductsSlug = async ({ q }: GetProductListParams) => {
    try {

        const params = new URLSearchParams();
        if (q) params.set("q", q);

        const url = `${process.env.API_URL}/products/v3/list?${params.toString()}`;

        const req = await fetch(url, {
            method: 'GET',
            next: { revalidate: 604800 } // Revalida cada semana
        });

        if (!req.ok) {
            return [];
        }

        const json = await req.json();
        console.log("Respuesta cruda de la API para lista de productos:", json);
        const products = ProductsSchema.parse(json);
        console.log("Productos obtenidos para lista:", products.length);
        return products;
    } catch (error) {
        console.error("Error fetching product list:", error);
        return [];
    }
};

export const getNewProducts = async () => {
    const url = `${process.env.API_URL}/products/v3/new?limit=4`;

    const req = await fetch(url, {
        method: 'GET',
        next: { revalidate: 86400 } // Revalida cada dia
    });

    if (!req.ok) {
        return null;
    }

    const json = await req.json();

    const products = ProductsPageSchema.parse(json);

    return products;
};

export const getDestacadosProducts = async () => {
    const url = `${process.env.API_URL}/products/v3/destacados/all?limit=4`;

    const req = await fetch(url, {
        method: 'GET',
        next: { revalidate: 86400 }
    });

    if (!req.ok) {
        return null;
    }

    const json = await req.json();
    const products = ProductsPageSchema.parse(json);
    return products;
};

export const getFrontPageProducts = async () => {
    const url = `${process.env.API_URL}/products/v3/frontpage/all`;
    const req = await fetch(url, {
        method: 'GET',
        // next: { revalidate: 86400 }
    });

    if (!req.ok) {
        return null;
    }

    const json = await req.json();
    const products = ProductsPageSchema.parse(json);
    return products;
};

export const getProductsRelated = async (slug: string) => {
    const url = `${process.env.API_URL}/products/v3/${slug}/related`;

    const req = await fetch(url, {
        method: 'GET'
    });

    if (!req.ok) {
        return null;
    }

    const json = await req.json();
    // console.log("Productos relacionados obtenidos:", json);
    const products = ProductsSchema.parse(json);
    return products;

}

type GetProductsByAdminParams = {
    page?: number;
    limit?: number;
    nombre?: string;
    sku?: string;
    barcode?: string;
    precioSort?: "asc" | "desc";
    stockSort?: "asc" | "desc";
    isActive?: boolean;
    esNuevo?: string;
    esDestacado?: string;
    query?: string;
    category?: string;
    brand?: string;
};

export const getProductsByAdmin = async (filters: GetProductsByAdminParams = {}) => {
    const token = await getToken();
    const paramsObject = Object.fromEntries(
        Object.entries(filters)
            .filter(([, value]) => value !== undefined && value !== "")
            .map(([key, value]) => [key, String(value)])
    );
    const queryString = new URLSearchParams(paramsObject).toString();

    const url = `${process.env.API_URL}/products/v3?${queryString}`;

    const req = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!req.ok) return null;
    const json = await req.json();
    return ProductsPageSchema.parse(json);
};


export const GetAllProductsSlug = async () => {
    const url = `${process.env.API_URL}/products/v3/all/slug`;
    const req = await fetch(url, {
        method: 'GET',
    });
    if (!req.ok) {
        return [];
    }

    const json = await req.json();
    const parsed = ProductSlugListSchema.safeParse(json);
    if (!parsed.success) {
        console.error("Error validando productos:", parsed.error);
        return [];
    }
    return parsed.data;
}

export const getProductsByBrandSlug = async (brandSlug: string) => {
    const url = `${process.env.API_URL}/products/v3/brand/${brandSlug}`;
    const req = await fetch(url, {
        method: 'GET',
    });
    if (!req.ok) {
        return null;
    }

    const json = await req.json();
    const products = ProductsPageWithFiltersSchema.parse(json);
    return products;
}



// ... imports existentes

/* ====================================================================
   🚀 CATALOGO SEO-FRIENDLY (Slug Based)
   Esta función adapta la respuesta de la API para el componente <ProductResults />
   ==================================================================== */

export const getProductsForCatalog = async (
    slugs: string[] = [],
    searchParams: { [key: string]: string | string[] | undefined } = {}
) => {
    try {
        const params = new URLSearchParams();

        // 1. Convertir Slugs a Query Param (El backend espera ?slugs=iphone,apple)
        if (slugs.length > 0) {
            params.append("slugs", slugs.join(","));
        }

        // 2. Convertir SearchParams del Frontend a Query Params de la API
        Object.entries(searchParams).forEach(([key, value]) => {
            if (value === undefined || value === null) return;

            if (Array.isArray(value)) {
                // Caso: ?color=rojo&color=azul
                value.forEach((v) => params.append(key, v));
            } else {
                params.append(key, value);
            }
        });

        // 3. Fetch al Endpoint Maestro
        const url = `${process.env.API_URL}/products/v3/mainpage?${params.toString()}`;

        const req = await fetch(url, {
            method: "GET",
            // Revalidación inteligente: El catálogo no cambia cada segundo, 1 hora está bien.
            // Si necesitas realtime en stock, baja esto o usa dynamic en el componente.
            next: { revalidate: 3600 },
        });

        if (!req.ok) return null;

        const json = await req.json();

        // 4. Validación con Zod (Tu esquema actualizado con filters como objeto)
        const data = ProductsPageWithFiltersSchema.parse(json);

        // 5. Construcción de Contexto para SEO (Títulos Dinámicos)
        // Intentamos encontrar el "Nombre Bonito" (ej: "Apple") basándonos en los slugs de la URL
        // cruzándolos con los filtros disponibles que devuelve la API.
        const findFilterName = (list: { slug: string; nombre: string }[] | undefined) =>
            list?.find((item) => slugs.includes(item.slug))?.nombre;

        return {
            products: data.products,
            filters: data.filters ?? null,

            // Estructura limpia para el componente Pagination
            pagination: {
                currentPage: data.currentPage,
                totalPages: data.totalPages,
                totalItems: data.totalProducts,
            },

            // Contexto para Breadcrumbs y H1
            context: {
                categoryName: findFilterName(data.filters?.categories),
                brandName: findFilterName(data.filters?.brands),
                searchQuery: searchParams.query as string | undefined,
            },

            // Si totalProducts es 0, el backend envió productos sugeridos (Fallback)
            isFallback: data.totalProducts === 0,
        };

    } catch (error) {
        console.error("Error en getProductsForCatalog:", error);
        return null;
    }
};



export const getCatalogData = async (
    slugs: string[],
    searchParams: { [key: string]: string | string[] | undefined }
): Promise<CatalogResponse | null> => {

    try {
        // 1. Construir URLSearchParams
        const params = new URLSearchParams();

        // Pasar los slugs como string separado por comas
        if (slugs.length > 0) {
            params.append("slugs", slugs.join(","));
        }

        // Pasar el resto de filtros (color, precio, sort, page)
        Object.entries(searchParams).forEach(([key, value]) => {
            if (value === undefined || value === null) return;
            if (Array.isArray(value)) {
                value.forEach(v => params.append(key, v));
            } else {
                params.append(key, value);
            }
        });

        // 2. Llamada al Backend
        const url = `${process.env.API_URL}/products/v3/catalog/resolve?${params.toString()}`;

        const res = await fetch(url, {
            method: "GET",
            // next: { revalidate: 60 * 60 }, // Cachear 1 hora
        });

        if (!res.ok) {
            console.error(`Catalog API Error: ${res.status}`);
            return null;
        }

        const json = await res.json();
        const result = CatalogResponseSchema.parse(json);
        return result;

    } catch (error) {
        console.error("Error fetching catalog data:", error);
        return null;
    }
};

/**
 * Obtiene específicamente el catálogo de OFERTAS.
 * Apunta a un endpoint dedicado para mejor performance y lógica de negocio.
 */
export const getCatalogDataOffers = async (
    searchParams: { [key: string]: string | string[] | undefined }
): Promise<CatalogResponse | null> => {

    try {
        const params = new URLSearchParams();

        // Mapeamos los searchParams a query string
        Object.entries(searchParams).forEach(([key, value]) => {
            if (value === undefined || value === null) return;
            if (Array.isArray(value)) {
                value.forEach(v => params.append(key, v));
            } else {
                params.append(key, value);
            }
        });

        // 🔥 Petición a endpoint DEDICADO
        const url = `${process.env.API_URL}/products/v3/offers/all?${params.toString()}`;

        const res = await fetch(url, {
            method: "GET",
            cache: "no-store",
            // next: { revalidate: 60 * 30 },
        });

        if (!res.ok) {
            console.error(`Offers API Error: ${res.status}`);
            return null;
        }

        const json = await res.json();

        // Validamos con el mismo esquema para poder reusar el CatalogLayout
        return CatalogResponseSchema.parse(json);

    } catch (error) {
        console.error("Error fetching offers data:", error);
        return null;
    }
};



export const getCatalogDataNewArrivals = async (
    searchParams: { [key: string]: string | string[] | undefined }
): Promise<CatalogResponse | null> => {
    try {
        const params = new URLSearchParams();
        Object.entries(searchParams).forEach(([key, value]) => {
            if (value === undefined || value === null) return;
            if (Array.isArray(value)) value.forEach(v => params.append(key, v));
            else params.append(key, value);
        });

        // Apunta al endpoint de novedades
        const url = `${process.env.API_URL}/products/v3/newarrivals/all?${params.toString()}`;

        const res = await fetch(url, {
            method: "GET",
            // Novedades no cambia cada minuto, podemos cachear un poco más
            // next: { revalidate: 3600 } // 1 hora
        });

        if (!res.ok) return null;
        const json = await res.json();
        return CatalogResponseSchema.parse(json);

    } catch (error) {
        console.error("Error fetching news data:", error);
        return null;
    }
};

// Reemplaza la función getCatalogDataByCollection existente.
// El endpoint se alinea con la ruta del backend: /collections/:slug/catalog

export const getCatalogDataByCollection = async (
    collectionSlug: string,
    searchParams: { [key: string]: string | string[] | undefined }
): Promise<CatalogResponse | null> => {
    try {
        const params = new URLSearchParams();
        Object.entries(searchParams).forEach(([key, value]) => {
            if (value === undefined || value === null) return;
            if (Array.isArray(value)) value.forEach(v => params.append(key, v));
            else params.append(key, value);
        });

        const url = `${process.env.API_URL}/products/v3/collections/${collectionSlug}/catalog?${params.toString()}`;

        const res = await fetch(url, {
            method: "GET",
            next: { tags: [`collection-${collectionSlug}`] },
            // next: { revalidate: 1800 }, // opcional: 30 min
        });

        if (!res.ok) {
            console.error(`Collection Catalog API Error [${collectionSlug}]: ${res.status}`);
            return null;
        }

        const json = await res.json();
        return CatalogResponseSchema.parse(json);

    } catch (error) {
        console.error("Error fetching collection catalog:", error);
        return null;
    }
};
