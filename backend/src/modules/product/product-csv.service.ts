// File: backend/src/modules/product/product-csv.service.ts
// Exportación e importación de productos en CSV (una fila por variante; si no hay variantes, una fila por producto).
//
// Columnas fijas:
//   id, slug, nombre, descripcion, categoria, marca, precio, precio_tachado, costo, stock, sku, barcode,
//   dias_envio, activo, destacado, imagenes, variante_sku, variante_barcode, variante_precio, variante_stock,
//   variante_imagenes
// Columnas dinámicas:
//   atributo:<clave>   → especificación del producto (p. ej. atributo:material)
//   variante:<clave>   → atributo de la variante (p. ej. variante:talla, variante:color)
//
// Importar: las filas con el mismo id (o slug, o nombre si no hay ninguno) forman un solo producto.
// "categoria" y "marca" son slugs. Si el id existe se actualiza; si no, se crea.
// Primero se valida todo (dry-run) y solo después se escribe.

import ProductModel from '../../models/product.model';
import CategoryModel from '../category/category.model';
import BrandModel from '../../models/brand.model';
import { AppError } from '../../utils/app-error';
import { parseCsv, stringifyCsv, detectDelimiter } from '../../utils/csv';
import { CreateProductSchema, UpdateProductSchema } from './product.dto';
import { ProductAdminService } from './product-admin.service';

const MAX_EXPORT = 5000;
const MAX_IMPORT_ROWS = 5000;

const FIXED_COLUMNS = [
    'id', 'slug', 'nombre', 'descripcion', 'categoria', 'marca', 'precio', 'precio_tachado', 'costo',
    'stock', 'sku', 'barcode', 'dias_envio', 'activo', 'destacado', 'imagenes',
    'variante_sku', 'variante_barcode', 'variante_precio', 'variante_stock', 'variante_imagenes',
] as const;

const ATTR_PREFIX = 'atributo:';
const VARIANT_PREFIX = 'variante:';
const LIST_SEP = '|';

export interface ImportReport {
    dryRun: boolean;
    filas: number;
    productos: number;
    creados: number;
    actualizados: number;
    errores: { fila: number; producto: string; mensaje: string }[];
    aplicado: boolean;
}

const str = (v: unknown) => (v == null ? '' : String(v));
const num = (v: string) => (v.trim() === '' ? undefined : Number(v.replace(',', '.')));
const yesNo = (v: string, fallback: boolean) => {
    const t = v.trim().toLowerCase();
    if (t === '') return fallback;
    return ['si', 'sí', 'yes', 'true', '1'].includes(t);
};
const list = (v: string) => v.split(LIST_SEP).map((s) => s.trim()).filter(Boolean);

export class ProductCsvService {
    constructor(private readonly admin: ProductAdminService) {}

    // ───────── Exportación ─────────

    async exportCsv(): Promise<string> {
        const products: any[] = await ProductModel.find({ $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }] })
            .sort({ createdAt: 1 })
            .limit(MAX_EXPORT)
            .populate('categoria', 'slug')
            .populate('brand', 'slug')
            .lean();

        // Columnas dinámicas: unión de todas las claves usadas en el catálogo
        const attrKeys = new Set<string>();
        const variantKeys = new Set<string>();
        for (const p of products) {
            Object.keys(p.atributos ?? {}).forEach((k) => attrKeys.add(k));
            for (const v of p.variants ?? []) Object.keys(v.atributos ?? {}).forEach((k) => variantKeys.add(k));
        }
        const attrCols = [...attrKeys].sort().map((k) => `${ATTR_PREFIX}${k}`);
        const variantCols = [...variantKeys].sort().map((k) => `${VARIANT_PREFIX}${k}`);
        const header = [...FIXED_COLUMNS, ...attrCols, ...variantCols];

        const rows: string[][] = [header];
        for (const p of products) {
            const base = {
                id: str(p._id),
                slug: str(p.slug),
                nombre: str(p.nombre),
                descripcion: str(p.descripcion).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
                categoria: str(p.categoria?.slug),
                marca: str(p.brand?.slug),
                precio: str(p.precio),
                precio_tachado: str(p.precioComparativo),
                costo: str(p.costo),
                stock: str(p.stock),
                sku: str(p.sku),
                barcode: str(p.barcode),
                dias_envio: str(p.diasEnvio),
                activo: p.isActive === false ? 'no' : 'si',
                destacado: p.esDestacado ? 'si' : 'no',
                imagenes: (p.imagenes ?? []).join(LIST_SEP),
            };
            const productAttrs = Object.fromEntries(attrCols.map((c) => [c, str(p.atributos?.[c.slice(ATTR_PREFIX.length)])]));

            const variants: any[] = p.variants ?? [];
            const lines = variants.length > 0 ? variants : [null];
            for (const v of lines) {
                const variantFields = v
                    ? {
                        variante_sku: str(v.sku),
                        variante_barcode: str(v.barcode),
                        variante_precio: str(v.precio),
                        variante_stock: str(v.stock),
                        variante_imagenes: (v.imagenes ?? []).join(LIST_SEP),
                    }
                    : { variante_sku: '', variante_barcode: '', variante_precio: '', variante_stock: '', variante_imagenes: '' };
                const variantAttrs = Object.fromEntries(
                    variantCols.map((c) => [c, str(v?.atributos?.[c.slice(VARIANT_PREFIX.length)])])
                );
                const record: Record<string, string> = { ...base, ...variantFields, ...productAttrs, ...variantAttrs };
                rows.push(header.map((col) => record[col] ?? ''));
            }
        }
        return stringifyCsv(rows, ';');
    }

    // ───────── Importación ─────────

    async importCsv(text: string, { dryRun }: { dryRun: boolean }): Promise<ImportReport> {
        const delimiter = detectDelimiter(text);
        const table = parseCsv(text, delimiter);
        if (table.length < 2) throw new AppError('El archivo no tiene filas de datos.', 400);

        const header = table[0].map((h) => h.trim().toLowerCase());
        for (const required of ['nombre', 'categoria', 'precio']) {
            if (!header.includes(required)) throw new AppError(`Falta la columna obligatoria "${required}".`, 400);
        }
        const dataRows = table.slice(1);
        if (dataRows.length > MAX_IMPORT_ROWS) throw new AppError(`Máximo ${MAX_IMPORT_ROWS} filas por importación.`, 400);

        const col = (row: string[], name: string) => {
            const i = header.indexOf(name);
            return i === -1 ? '' : (row[i] ?? '').trim();
        };
        const attrCols = header
            .map((h, i) => ({ h, i }))
            .filter(({ h }) => h.startsWith(ATTR_PREFIX));
        const variantCols = header
            .map((h, i) => ({ h, i }))
            .filter(({ h }) => h.startsWith(VARIANT_PREFIX));

        // Agrupar filas por producto
        const groups = new Map<string, { rowNumber: number; row: string[] }[]>();
        dataRows.forEach((row, idx) => {
            const key = col(row, 'id') || col(row, 'slug') || col(row, 'nombre').toLowerCase();
            if (!key) return;
            const list = groups.get(key) ?? [];
            list.push({ rowNumber: idx + 2, row });
            groups.set(key, list);
        });

        // Búsquedas de categorías y marcas por slug
        const categorySlugs = [...new Set(dataRows.map((r) => col(r, 'categoria')).filter(Boolean))];
        const brandSlugs = [...new Set(dataRows.map((r) => col(r, 'marca')).filter(Boolean))];
        const categories = await CategoryModel.find({ slug: { $in: categorySlugs } }).select('_id slug').lean();
        const brands = await BrandModel.find({ slug: { $in: brandSlugs } }).select('_id slug').lean();
        const categoryIds = new Map(categories.map((c: any) => [c.slug, String(c._id)]));
        const brandIds = new Map(brands.map((b: any) => [b.slug, String(b._id)]));

        const report: ImportReport = {
            dryRun,
            filas: dataRows.length,
            productos: groups.size,
            creados: 0,
            actualizados: 0,
            errores: [],
            aplicado: false,
        };

        const ready: { id?: string; body: Record<string, unknown>; label: string; firstRow: number }[] = [];

        for (const [key, rows] of groups) {
            const first = rows[0];
            const label = col(first.row, 'nombre') || key;
            const fail = (fila: number, mensaje: string) => report.errores.push({ fila, producto: label, mensaje });

            const categoriaId = categoryIds.get(col(first.row, 'categoria'));
            if (!categoriaId) {
                fail(first.rowNumber, `La categoría "${col(first.row, 'categoria')}" no existe (usa el slug).`);
                continue;
            }
            const marca = col(first.row, 'marca');
            if (marca && !brandIds.has(marca)) {
                fail(first.rowNumber, `La marca "${marca}" no existe (usa el slug).`);
                continue;
            }

            const id = col(first.row, 'id') || undefined;
            if (id) {
                const exists = await ProductModel.exists({ _id: id });
                if (!exists) {
                    fail(first.rowNumber, `No existe un producto con id ${id}.`);
                    continue;
                }
            }

            const atributos: Record<string, string> = {};
            for (const { h, i } of attrCols) {
                const v = (first.row[i] ?? '').trim();
                if (v) atributos[h.slice(ATTR_PREFIX.length)] = v;
            }

            const variants = [];
            for (const { row, rowNumber } of rows) {
                const sku = col(row, 'variante_sku');
                const precioVar = col(row, 'variante_precio');
                const variantAttrs: Record<string, string> = {};
                for (const { h, i } of variantCols) {
                    const v = (row[i] ?? '').trim();
                    if (v) variantAttrs[h.slice(VARIANT_PREFIX.length)] = v;
                }
                if (!sku && !precioVar && Object.keys(variantAttrs).length === 0) continue;
                variants.push({
                    sku: sku || undefined,
                    barcode: col(row, 'variante_barcode') || undefined,
                    precio: num(precioVar),
                    stock: num(col(row, 'variante_stock')) ?? 0,
                    imagenes: list(col(row, 'variante_imagenes')),
                    atributos: variantAttrs,
                    _fila: rowNumber,
                });
            }

            const body: Record<string, unknown> = {
                nombre: col(first.row, 'nombre'),
                descripcion: col(first.row, 'descripcion') || undefined,
                categoria: categoriaId,
                brand: marca ? brandIds.get(marca) : undefined,
                precio: num(col(first.row, 'precio')),
                precioComparativo: num(col(first.row, 'precio_tachado')),
                costo: num(col(first.row, 'costo')),
                stock: variants.length > 0 ? undefined : (num(col(first.row, 'stock')) ?? 0),
                sku: col(first.row, 'sku') || undefined,
                barcode: col(first.row, 'barcode') || undefined,
                diasEnvio: num(col(first.row, 'dias_envio')),
                isActive: yesNo(col(first.row, 'activo'), true),
                esDestacado: yesNo(col(first.row, 'destacado'), false),
                imagenes: list(col(first.row, 'imagenes')),
                atributos,
                variants: variants.map(({ _fila, ...v }) => v),
            };

            // Validación con el mismo contrato que usa la API
            const schema = id ? UpdateProductSchema.shape.body : CreateProductSchema.shape.body;
            const parsed = schema.safeParse(id ? stripUndefined(body) : body);
            if (!parsed.success) {
                const issue = parsed.error.issues[0];
                const where = issue.path.length ? issue.path.join('.') : 'producto';
                fail(first.rowNumber, `${where}: ${issue.message}`);
                continue;
            }
            ready.push({ id, body: parsed.data as Record<string, unknown>, label, firstRow: first.rowNumber });
        }

        if (report.errores.length > 0 || dryRun) {
            report.creados = ready.filter((r) => !r.id).length;
            report.actualizados = ready.filter((r) => r.id).length;
            return report;
        }

        // Escritura: solo si todo el archivo es válido
        for (const item of ready) {
            try {
                if (item.id) {
                    await this.admin.update(item.id, item.body as any);
                    report.actualizados++;
                } else {
                    await this.admin.create(item.body as any);
                    report.creados++;
                }
            } catch (error) {
                const msg = error instanceof AppError ? error.message : 'Error inesperado al guardar';
                report.errores.push({ fila: item.firstRow, producto: item.label, mensaje: msg });
            }
        }
        report.aplicado = report.errores.length === 0;
        return report;
    }
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
    return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as T;
}
