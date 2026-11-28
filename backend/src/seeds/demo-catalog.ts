// File: backend/src/seeds/demo-catalog.ts
// Carga y borra el catálogo de demostración (demo-catalog.data.ts). Idempotente: se puede
// ejecutar varias veces; actualiza por slug/clave en lugar de duplicar.

import { Types } from 'mongoose';
import Attribute from '../modules/attribute/attribute.model';
import Category from '../modules/category/category.model';
import Brand from '../models/brand.model';
import Product from '../models/product.model';
import Collection from '../models/collection.model';
import SliderBanner from '../models/slider-banner.model';
import { Section } from '../models/section.model';
import {
    DEMO_ATTRIBUTES,
    DEMO_BANNERS,
    DEMO_BRANDS,
    DEMO_CATEGORIES,
    DEMO_PRODUCTS,
    DEMO_SECTIONS,
    DEMO_TAG,
    DemoProduct,
    unsplash,
} from './demo-catalog.data';

const SIZES = { ropa: ['xs', 's', 'm', 'l', 'xl'], calzado: ['36', '37', '38', '39', '40', '41', '42', '43', '44'] } as const;

export interface DemoSeedReport {
    attributes: number;
    brands: number;
    categories: number;
    products: number;
    banners: number;
    sections: number;
}

async function upsertAttributes(): Promise<Map<string, Types.ObjectId>> {
    const ids = new Map<string, Types.ObjectId>();
    for (const a of DEMO_ATTRIBUTES) {
        let doc = await Attribute.findOne({ key: a.key, deletedAt: null });
        if (!doc) {
            doc = await Attribute.create({ ...a, isFilterable: true });
        } else {
            // Conserva los valores existentes y añade los que falten.
            const existing = new Set(doc.values.map((v) => v.key));
            const missing = a.values.filter((v) => !existing.has(v.key));
            let changed = false;
            if (missing.length) {
                doc.values.push(...missing);
                changed = true;
            }
            // Las tallas pasan a tipo "size" con su guía, salvo que ya tengan una guía editada en el panel.
            if (a.type === 'size' && (doc.type !== 'size' || !doc.sizeGuide?.columns?.length)) {
                doc.type = 'size';
                doc.sizeGuide = a.sizeGuide ?? null;
                changed = true;
            }
            if (changed) await doc.save();
        }
        ids.set(a.key, doc._id as Types.ObjectId);
    }
    return ids;
}

async function upsertBrands(): Promise<Map<string, Types.ObjectId>> {
    const ids = new Map<string, Types.ObjectId>();
    for (const b of DEMO_BRANDS) {
        const doc = await Brand.findOneAndUpdate(
            { slug: b.slug },
            { $set: { ...b, isActive: true } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        ids.set(b.slug, doc._id);
    }
    return ids;
}

async function upsertCategories(attrIds: Map<string, Types.ObjectId>): Promise<Map<string, Types.ObjectId>> {
    const ids = new Map<string, Types.ObjectId>();
    // Los padres van antes en DEMO_CATEGORIES.
    for (const c of DEMO_CATEGORIES) {
        const doc = await Category.findOneAndUpdate(
            { slug: c.slug, deletedAt: null },
            {
                $set: {
                    nombre: c.nombre,
                    slug: c.slug,
                    parent: c.parent ? ids.get(c.parent) : null,
                    image: c.image ? unsplash(c.image, 800) : undefined,
                    order: c.order,
                    isActive: true,
                    attributeIds: c.attributes.map((k) => attrIds.get(k)).filter(Boolean),
                },
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        ids.set(c.slug, doc._id as Types.ObjectId);
    }
    return ids;
}

function buildVariants(p: DemoProduct, index: number) {
    if (!p.sizes) return [];
    const sizes = SIZES[p.sizes];
    const key = p.sizes === 'ropa' ? 'talla' : 'talla-calzado';
    return sizes.map((size, i) => ({
        nombre: size.toUpperCase(),
        sku: `DEMO-${index + 1}-${size}`.toUpperCase(),
        // Algunas tallas agotadas para que el selector se vea realista.
        stock: (i + index) % 5 === 0 ? 0 : 2 + ((i * 3 + index) % 6),
        atributos: { [key]: size },
    }));
}

async function upsertProducts(
    brandIds: Map<string, Types.ObjectId>,
    categoryIds: Map<string, Types.ObjectId>,
    collectionIds: Map<string, Types.ObjectId>
): Promise<number> {
    const now = Date.now();
    for (const [index, p] of DEMO_PRODUCTS.entries()) {
        const variants = buildVariants(p, index);
        await Product.findOneAndUpdate(
            { slug: p.slug },
            {
                $set: {
                    nombre: p.nombre,
                    slug: p.slug,
                    descripcion: `<p>${p.descripcion}</p>`,
                    precio: p.precio,
                    precioComparativo: p.precioComparativo,
                    costo: Math.round(p.precio * 0.45),
                    imagenes: p.images.map((id) => unsplash(id)),
                    categoria: categoryIds.get(p.category),
                    brand: brandIds.get(p.brand),
                    // Igual que el panel: con variantes, el stock total es la suma de las tallas.
                    stock: variants.length ? variants.reduce((sum, v) => sum + v.stock, 0) : p.stock ?? 5,
                    sku: `DEMO-${index + 1}`,
                    isActive: true,
                    deletedAt: null,
                    atributos: { color: p.color, material: p.material },
                    variants,
                    tags: [DEMO_TAG],
                    diasEnvio: 2,
                    collections: p.collections.map((c) => collectionIds.get(c)).filter(Boolean),
                    // Fechas escalonadas: "Novedades" y el orden por fecha se ven naturales.
                    createdAt: new Date(now - index * 36 * 60 * 60 * 1000),
                },
            },
            { upsert: true, new: true, setDefaultsOnInsert: true, timestamps: false }
        );
    }
    return DEMO_PRODUCTS.length;
}

async function upsertHomepage(): Promise<{ banners: number; sections: number }> {
    for (const b of DEMO_BANNERS) {
        await SliderBanner.findOneAndUpdate(
            { title: b.title, destUrl: b.destUrl },
            {
                $set: {
                    title: b.title,
                    subtitle: b.subtitle,
                    destUrl: b.destUrl,
                    order: b.order,
                    isActive: true,
                    media: { imageUrl: unsplash(b.image, 2000), mobileImageUrl: unsplash(b.image, 900), objectFit: 'cover' },
                    design: { layout: 'background-media', theme: 'dark' },
                },
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
    }
    for (const s of DEMO_SECTIONS) {
        await Section.findOneAndUpdate(
            { slug: s.slug },
            {
                $set: {
                    title: s.title,
                    slug: s.slug,
                    type: 'featured_collections',
                    order: s.order,
                    isActive: true,
                    settings: { gridColumns: s.blocks.length },
                    // Categorías en vertical; historias en cuadrado.
                    blocks: s.blocks.map((blk) => ({ ...blk, imageUrl: unsplash(blk.imageUrl, 1000), aspectRatio: s.blocks.length > 3 ? '9:16' : '1:1' })),
                },
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
    }
    return { banners: DEMO_BANNERS.length, sections: DEMO_SECTIONS.length };
}

export async function seedDemoCatalog(): Promise<DemoSeedReport> {
    const attrIds = await upsertAttributes();
    const brandIds = await upsertBrands();
    const categoryIds = await upsertCategories(attrIds);

    const collections = await Collection.find({ slug: { $in: ['featured', 'new-arrivals', 'on-sale'] }, deletedAt: null }, { slug: 1 }).lean();
    const collectionIds = new Map(collections.map((c) => [c.slug, c._id as Types.ObjectId]));

    const products = await upsertProducts(brandIds, categoryIds, collectionIds);
    const home = await upsertHomepage();

    return {
        attributes: attrIds.size,
        brands: brandIds.size,
        categories: categoryIds.size,
        products,
        ...home,
    };
}

/**
 * Borra lo creado por la demo. Marcas y categorías solo se borran si ya no tienen productos
 * (por si se usaron para productos reales). Los atributos se conservan: pueden estar en uso.
 */
export async function removeDemoCatalog() {
    const products = await Product.deleteMany({ tags: DEMO_TAG });

    const brands = [];
    for (const b of DEMO_BRANDS) {
        const brand = await Brand.findOne({ slug: b.slug });
        if (brand && !(await Product.exists({ brand: brand._id }))) {
            await brand.deleteOne();
            brands.push(b.slug);
        }
    }

    const categories = [];
    for (const c of [...DEMO_CATEGORIES].reverse()) { // hijas antes que padres
        const cat = await Category.findOne({ slug: c.slug, deletedAt: null });
        if (!cat) continue;
        const inUse = (await Product.exists({ categoria: cat._id })) || (await Category.exists({ parent: cat._id, deletedAt: null }));
        if (!inUse) {
            await cat.deleteOne();
            categories.push(c.slug);
        }
    }

    const banners = await SliderBanner.deleteMany({ $or: DEMO_BANNERS.map((b) => ({ title: b.title, destUrl: b.destUrl })) });
    const sections = await Section.deleteMany({ slug: { $in: DEMO_SECTIONS.map((s) => s.slug) } });

    return {
        products: products.deletedCount,
        brands: brands.length,
        categories: categories.length,
        banners: banners.deletedCount,
        sections: sections.deletedCount,
    };
}
