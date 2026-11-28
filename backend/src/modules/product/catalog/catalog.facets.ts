// backend/src/modules/product-v3/catalog/catalog.facets.ts
// Facetas compartidas de catálogo (pipelines de $facet).

export const CATALOG_FACET = {
    totalCount: [{ $count: 'count' }],
    brands: [
        { $group: { _id: "$brand" } },
        { $match: { _id: { $ne: null } } },
        { $lookup: { from: "brands", localField: "_id", foreignField: "_id", as: "b" } },
        { $unwind: "$b" },
        { $project: { id: { $toString: "$b._id" }, nombre: "$b.nombre", slug: "$b.slug" } },
        { $sort: { nombre: 1 } }
    ],
    lines: [
        { $match: { line: { $exists: true, $ne: null } } },
        { $group: { _id: "$line" } },
        { $addFields: { lObj: { $toObjectId: "$_id" } } },
        { $lookup: { from: "productlines", localField: "lObj", foreignField: "_id", as: "l" } },
        { $unwind: "$allAttrs" },
        { $group: { _id: { k: "$allAttrs.k", v: "$allAttrs.v" }, count: { $sum: 1 } } },
        {
            $group: {
                _id: "$_id.k",
                values: { $push: { value: "$_id.v", count: "$count" } }
            }
        },
        { $project: { name: "$_id", values: 1, _id: 0 } }
    ],
    categories: [
        { $group: { _id: "$categoria" } },
        { $match: { _id: { $ne: null } } },
        { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "c" } },
        { $unwind: "$c" },
        { $project: { id: { $toString: "$c._id" }, nombre: "$c.nombre", slug: "$c.slug" } },
        { $sort: { nombre: 1 } }
    ],
    atributos: [
        {
            $project: {
                categoria: 1, // Necesario para el lookup de reglas
                allAttrs: {
                    $concatArrays: [
                        { $objectToArray: { $ifNull: ["$atributos", {}] } },
                        {
                            $reduce: {
                                input: { $ifNull: ["$variants", []] },
                                initialValue: [],
                                in: { $concatArrays: ["$$value", { $objectToArray: { $ifNull: ["$$this.atributos", {}] } }] }
                            }
                        }
                    ]
                }
            }
        },
        { $unwind: "$allAttrs" },
        { $match: { "allAttrs.v": { $nin: [null, ""] } } },
        // --- MATCH PARA EVALUAR isFilterable ---
        {
            $lookup: {
                from: "categories",
                localField: "categoria",
                foreignField: "_id",
                as: "catInfo"
            }
        },
        { $unwind: { path: "$catInfo", preserveNullAndEmptyArrays: true } },
        // Las definiciones viven en la colección attributes; la categoría solo guarda sus IDs
        {
            $lookup: {
                from: "attributes",
                localField: "catInfo.attributeIds",
                foreignField: "_id",
                as: "catAttrs"
            }
        },
        {
            $addFields: {
                matchedAttrRule: {
                    $filter: {
                        input: { $ifNull: ["$catAttrs", []] },
                        as: "rule",
                        cond: { $eq: [{ $toLower: "$$rule.key" }, { $toLower: "$allAttrs.k" }] }
                    }
                }
            }
        },
        { $unwind: { path: "$matchedAttrRule", preserveNullAndEmptyArrays: true } },
        {
            $match: {
                // Solo atributos definidos en la categoría del producto y marcados como filtrables
                "matchedAttrRule.isFilterable": true
            }
        },
        // --- FIN LÓGICA DE FILTRADO ---
        {
            $group: {
                _id: { k: "$allAttrs.k", v: "$allAttrs.v" },
                count: { $sum: 1 },
                // Tipo del atributo y posición del valor en su definición (orden de tallas XS→XL).
                type: { $first: "$matchedAttrRule.type" },
                order: { $first: { $indexOfArray: ["$matchedAttrRule.values.key", "$allAttrs.v"] } },
            }
        },
        { $sort: { order: 1 } },
        {
            $group: {
                _id: "$_id.k",
                type: { $first: "$type" },
                values: { $push: { value: "$_id.v", count: "$count" } }
            }
        },
        { $project: { name: "$_id", type: { $ifNull: ["$type", "select"] }, values: 1, _id: 0 } },
        { $sort: { name: 1 } }
    ],
    priceRangeFacet: [
        { $group: { _id: null, min: { $min: "$precio" }, max: { $max: "$precio" } } }
    ]
};
