// backend/src/modules/product-v3/product-admin.service.ts
import { Types, FilterQuery } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { generateUniqueSlug } from '../../utils/slug';
import { IProductRepository } from './repositories/product.repository.interface';
import { IProduct } from '../../models/product.model';

type Body = Record<string, any>;
type QueryParams = Record<string, string | undefined>;

export class ProductAdminService {
    constructor(private readonly productRepository: IProductRepository) {}

    // ── Listado para administración (admin y vendedor) ──

    async list(query: QueryParams) {
        const currentPage = Math.max(parseInt(query.page ?? '1', 10) || 1, 1);
        const pageSize = Math.max(parseInt(query.limit ?? '10', 10) || 10, 1);

        // Excluye productos eliminados lógicamente
        const filter: Record<string, any> = {
            $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }],
        };
        const and: Record<string, any>[] = [];

        if (query.query) {
            const rx = new RegExp(query.query.trim(), 'i');
            and.push({
                $or: [
                    { nombre: { $regex: rx } },
                    { descripcion: { $regex: rx } },
                    { sku: { $regex: rx } },
                    { barcode: { $regex: rx } },
                    { 'variants.sku': { $regex: rx } },
                    { 'variants.barcode': { $regex: rx } },
                ],
            });
        }

        if (query.nombre) filter.nombre = { $regex: new RegExp(query.nombre.trim(), 'i') };

        // Corrección: antes el filtro por SKU reemplazaba el $or de deletedAt y mostraba borrados
        if (query.sku) {
            const rx = new RegExp(query.sku.trim(), 'i');
            and.push({ $or: [{ sku: { $regex: rx } }, { 'variants.sku': { $regex: rx } }] });
        }

        if (query.barcode) {
            const rx = new RegExp(query.barcode.trim(), 'i');
            and.push({ $or: [{ barcode: { $regex: rx } }, { 'variants.barcode': { $regex: rx } }] });
        }

        if (query.isActive === 'true' || query.isActive === 'false') filter.isActive = query.isActive === 'true';
        if (query.esNuevo === 'true' || query.esNuevo === 'false') filter.esNuevo = query.esNuevo === 'true';
        if (query.esDestacado === 'true' || query.esDestacado === 'false') filter.esDestacado = query.esDestacado === 'true';
        if (query.brand) filter.brand = query.brand;
        if (query.category && Types.ObjectId.isValid(query.category)) {
            filter.categoria = new Types.ObjectId(query.category);
        }

        if (and.length > 0) filter.$and = and;

        const sort: Record<string, 1 | -1> = {};
        if (query.precioSort === 'asc' || query.precioSort === 'desc') {
            sort.precio = query.precioSort === 'asc' ? 1 : -1;
        }
        if (query.stockSort === 'asc' || query.stockSort === 'desc') {
            sort.stock = query.stockSort === 'asc' ? 1 : -1;
        }
        if (Object.keys(sort).length === 0) sort.updatedAt = -1;

        const { products, total } = await this.productRepository.findAdminPage(
            filter as FilterQuery<IProduct>,
            sort,
            currentPage,
            pageSize
        );

        return {
            products,
            totalPages: Math.ceil(total / pageSize),
            currentPage,
            totalProducts: total,
        };
    }

    // ── Crear ──

    async create(body: Body) {
        const {
            nombre, descripcion, precio, precioComparativo, costo, imagenes, categoria, stock, sku, barcode,
            isActive, atributos, atributosDetalle, especificaciones, brand, diasEnvio, variants, line, tags,
            weight, dimensions, metaTitle, metaDescription, complementarios, collections,
        } = body;

        if (!(await this.productRepository.categoryIsActive(categoria))) {
            throw new AppError('La categoría especificada no existe o está eliminada.', 400);
        }
        validateCommon({ imagenes, atributos, especificaciones, precioComparativo, precio });

        const resolvedCollectionIds = Array.isArray(collections) && collections.length > 0
            ? collections.map((id: string) => new Types.ObjectId(id))
            : [];

        const dias = diasEnvio ? Number(diasEnvio) : 1;
        const slug = await generateUniqueSlug(nombre);

        const preparedVariants = prepareVariantsForCreate(variants);
        ensureNoDuplicateVariants(preparedVariants);
        await ensureUniqueCodes(this.productRepository, undefined, collectCodes({ sku, barcode, variants: preparedVariants }));

        const totalStock = preparedVariants.length > 0
            ? preparedVariants.reduce((sum, v) => sum + (v.stock || 0), 0)
            : stock;

        await this.productRepository.insertProduct({
            nombre,
            slug,
            descripcion,
            precio: Number(precio),
            precioComparativo: precioComparativo ? Number(precioComparativo) : undefined,
            costo,
            imagenes,
            categoria,
            stock: totalStock,
            sku,
            barcode,
            isActive,
            atributos,
            atributosDetalle: prepareDetalle(atributosDetalle),
            especificaciones: mapSpecifications(especificaciones) ?? [],
            brand,
            diasEnvio: dias,
            variants: preparedVariants,
            line,
            tags: tags ?? [],
            weight: weight ? Number(weight) : undefined,
            dimensions: dimensions ?? undefined,
            metaTitle: metaTitle ?? undefined,
            metaDescription: metaDescription ?? undefined,
            complementarios: complementarios ?? [],
            collections: resolvedCollectionIds,
        });

        return { message: 'Producto creado correctamente' };
    }

    // ── Editar ──

    async update(id: string, body: Body) {
        const doc = await this.productRepository.findProductDoc(id);
        if (!doc) throw new AppError('Producto no encontrado', 404);

        const {
            nombre, descripcion, precio, precioComparativo, costo, imagenes, categoria, stock, sku, barcode,
            isActive, atributos, atributosDetalle, especificaciones, brand, diasEnvio, variants, line,
            complementarios, collections,
        } = body;

        validateCommon({ imagenes, atributos, especificaciones, precioComparativo: undefined, precio: undefined });

        if (categoria) {
            if (!(await this.productRepository.categoryIsActive(categoria))) {
                throw new AppError('La categoría específica no existe o está eliminada', 400);
            }
            doc.categoria = categoria;
        }

        // Colecciones: las de sistema vienen del admin; las personalizadas se conservan tal cual
        if (Array.isArray(collections)) {
            const systemIds = new Set(await this.productRepository.findSystemCollectionIds());
            const customIds: any[] = (doc.collections || []).filter((cId: any) => !systemIds.has(String(cId)));
            doc.collections = [
                ...customIds.map((cId) => new Types.ObjectId(String(cId))),
                ...collections.map((cId: string) => new Types.ObjectId(String(cId))),
            ];
        }

        doc.diasEnvio = diasEnvio ? Number(diasEnvio) : doc.diasEnvio;

        if (Array.isArray(variants) && variants.length > 0) {
            const prepared = prepareVariantsForUpdate(variants);
            ensureNoDuplicateVariants(prepared);
            doc.variants = prepared;
            doc.stock = prepared.reduce((sum, v) => sum + (v.stock || 0), 0);
        } else {
            doc.variants = [];
            if (stock != null) doc.stock = Number(stock);
        }

        if (nombre && nombre !== doc.nombre) {
            doc.slug = await generateUniqueSlug(nombre);
            doc.nombre = nombre;
        }

        if (descripcion) doc.descripcion = descripcion;
        if (precio != null) doc.precio = Number(precio);

        const pc = Number(precioComparativo);
        doc.precioComparativo =
            precioComparativo != null && pc > 0 && (precio == null || pc >= Number(precio))
                ? pc
                : undefined;

        if (costo != null) doc.costo = Number(costo);
        if (imagenes) doc.imagenes = imagenes;
        if (sku) doc.sku = sku;
        if (barcode) doc.barcode = barcode;
        if (brand) doc.brand = brand;
        if (atributos) doc.atributos = atributos;

        if (atributosDetalle && typeof atributosDetalle === 'object') {
            doc.atributosDetalle = prepareDetalle(atributosDetalle);
        } else if (Object.prototype.hasOwnProperty.call(body, 'atributosDetalle')) {
            doc.atributosDetalle = {};
        }

        if (especificaciones) doc.especificaciones = mapSpecifications(especificaciones);

        doc.isActive = isActive ?? doc.isActive;
        doc.line = line ?? doc.line;
        doc.complementarios = complementarios ?? doc.complementarios;

        if (sku !== undefined || barcode !== undefined || Array.isArray(variants)) {
            await ensureUniqueCodes(this.productRepository, id, collectCodes(doc));
        }
        await this.productRepository.saveProductDoc(doc);

        return { message: 'Producto actualizado correctamente' };
    }
}

// ── Helpers (reglas idénticas al legacy) ──

function validateCommon(input: {
    imagenes?: unknown[];
    atributos?: unknown;
    especificaciones?: unknown;
    precioComparativo?: unknown;
    precio?: unknown;
}) {
    const { imagenes, atributos, especificaciones, precioComparativo, precio } = input;
    if (imagenes && (imagenes as unknown[]).length > 15) {
        throw new AppError('No se pueden subir más de 15 imágenes', 400);
    }
    if (atributos && typeof atributos !== 'object') {
        throw new AppError('Los atributos deben ser un objeto', 400);
    }
    if (especificaciones && !Array.isArray(especificaciones)) {
        throw new AppError('Las especificaciones deben ser un array', 400);
    }
    if (precioComparativo && precio !== undefined && Number(precioComparativo) < Number(precio)) {
        throw new AppError('El precio comparativo no puede ser menor al precio', 400);
    }
}

function prepareDetalle(input: unknown): Record<string, unknown> {
    if (!input || typeof input !== 'object') return {};
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(input as Record<string, any>)) {
        const item = (input as Record<string, any>)[key];
        // Solo isFeatured: valor e icono no se duplican aquí
        out[key] = { isFeatured: item?.isFeatured === true || item?.isFeatured === 'true' };
    }
    return out;
}

function mapSpecifications(input: unknown): any[] | undefined {
    if (!input) return undefined;
    return (input as any[]).map((spec) => ({
        key: spec.key,
        value: spec.value,
        icon: spec.icon || null,
        isFeatured: spec.isFeatured === true || spec.isFeatured === 'true',
    }));
}

function generatedVariantName(attributes: Record<string, any>): string {
    return Object.keys(attributes)
        .sort()
        .map((key) => `${attributes[key]}`)
        .join(' / ');
}

function prepareVariantsForCreate(variants: unknown): any[] {
    if (!variants || !Array.isArray(variants)) return [];
    return variants.map((v: any) => {
        if (!v.atributos || typeof v.atributos !== 'object') {
            throw new AppError('Cada variante debe tener atributos válidos', 400);
        }
        return {
            nombre: v.nombre ? v.nombre : generatedVariantName(v.atributos),
            precio: v.precio ? Number(v.precio) : undefined,
            precioComparativo: v.precioComparativo ? Number(v.precioComparativo) : undefined,
            stock: v.stock ? Number(v.stock) : 0,
            sku: v.sku,
            barcode: v.barcode,
            imagenes: v.imagenes ?? [],
            atributos: v.atributos,
        };
    });
}

function prepareVariantsForUpdate(variants: any[]): any[] {
    return variants.map((v: any) => {
        if (!v.atributos || typeof v.atributos !== 'object') {
            throw new AppError('Cada variante debe tener atributos válidos', 400);
        }
        let precioComparativo = v.precioComparativo != null ? Number(v.precioComparativo) : undefined;
        if (precioComparativo !== undefined && (precioComparativo <= 0 || (v.precio != null && precioComparativo < Number(v.precio)))) {
            precioComparativo = undefined;
        }
        return {
            nombre: v.nombre || generatedVariantName(v.atributos),
            precio: v.precio != null ? Number(v.precio) : undefined,
            precioComparativo,
            stock: v.stock != null ? Number(v.stock) : 0,
            sku: v.sku,
            barcode: v.barcode,
            imagenes: v.imagenes ?? [],
            atributos: v.atributos,
        };
    });
}

/** Clave canónica de una combinación: sin importar el orden de las claves, mayúsculas ni espacios. */
function variantKey(atributos: Record<string, string> = {}): string {
    return JSON.stringify(
        Object.entries(atributos)
            .map(([k, v]) => [k.trim().toLowerCase(), String(v ?? '').trim().toLowerCase()] as const)
            .filter(([, v]) => v !== '')
            .sort(([a], [b]) => a.localeCompare(b))
    );
}

function ensureNoDuplicateVariants(variants: any[]) {
    const seen = new Set<string>();
    for (const v of variants) {
        const key = variantKey(v.atributos);
        if (seen.has(key)) throw new AppError('Variantes duplicadas detectadas', 400);
        seen.add(key);
    }
}

type CodeSource = { sku?: string; barcode?: string; variants?: { sku?: string; barcode?: string }[] };

/** Todos los SKU y códigos de barras de un producto (principal y variantes). */
function collectCodes(src: CodeSource): string[] {
    return [src.sku, src.barcode, ...(src.variants ?? []).flatMap((v) => [v.sku, v.barcode])]
        .map((c) => (typeof c === 'string' ? c.trim() : ''))
        .filter(Boolean);
}

/** Un SKU o código no puede repetirse dentro del producto ni existir ya en otro producto. */
async function ensureUniqueCodes(repo: IProductRepository, productId: string | undefined, codes: string[]) {
    const repeated = codes.find((c, i) => codes.indexOf(c) !== i);
    if (repeated) throw new AppError(`El SKU o código "${repeated}" está repetido en el producto`, 400);

    const conflicts = await repo.findProductIdsWithCodes(codes, productId);
    if (conflicts.length > 0) {
        throw new AppError('Algún SKU o código de barras ya está registrado en otro producto', 400);
    }
}
