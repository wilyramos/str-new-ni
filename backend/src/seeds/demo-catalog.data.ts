// File: backend/src/seeds/demo-catalog.data.ts
// Catálogo de DEMOSTRACIÓN estilo boutique de moda de lujo multimarca.
// Las marcas son ficticias a propósito: no se publican productos inventados de marcas reales.
// Fotos de Unsplash (licencia libre) elegidas sin logos de marcas visibles.

export const DEMO_TAG = 'demo';

export const unsplash = (id: string, w = 1200) =>
    `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

// ── Fotos ─────────────────────────────────────────────────────────────────
export const IMG = {
    // Editoriales (portada)
    heroWoman: '1515886657613-9f3515b0c78f',
    heroCoat: '1539109136881-3be0616acf4b',
    heroBurgundy: '1483985988355-763728e1935b',
    heroSunglasses: '1469334031218-e382a71b716b',
    heroSuit: '1617137968427-85924c800a22',
    heroLeather: '1520975954732-35dd22299614',
    rack: '1490481651871-ab68de25d43d',
    knitFlatlay: '1434389677669-e08b4cac3105',
    colorRack: '1601924994987-69e26d50dc26',
    denimFlatlay: '1525507119028-ed4c629a60a3',
    // Producto
    redTopHandle: '1584917865442-de89df76afd3',
    floralBag: '1591561954557-26941169b49e',
    roseBracelet: '1611591437281-460bfbe1220a',
    whiteTeeMan: '1521572163474-6864f9cf17ab',
    leatherJacket: '1551028719-00167b16eac5',
    redMaxiDress: '1595777457583-95e059d581b8',
    floralDress: '1572804013309-59a88b7e92f1',
    floralHeels: '1543163521-1bf539c55dd2',
    chunkySneakers: '1560769629-975ec94e6a86',
    roundSunglasses: '1511499767150-a48a237f0083',
    pinkJoggers: '1594633312681-425c7b97ccd1',
    bomber: '1591047139829-d91aecb6caea',
    dressShirt: '1598033129183-c4f50c736f10',
    knitPoncho: '1576566588028-4147f3842f27',
    stripedTrousers: '1509631179647-0177331693ae',
    tartanBlazer: '1485968579580-b6d095142e6e',
    suitJacket: '1507679799987-c73779587ccf',
    derbyShoes: '1614252235316-8c857d38b5f4',
    wickerBag: '1590874103328-eac38a683ce7',
    pinkShoulderBag: '1566150905458-1bf1fc113f0d',
    lilacTee: '1622470953794-aa9c70b0fb9d',
    sapphireEarrings: '1535632066927-ab7c9ab60908',
    crescentNecklace: '1599643478518-a784e5dc4c8f',
    chainBracelet: '1602173574767-37ac01994b2a',
    hoopEarrings: '1617038220319-276d3cfab638',
    goldRings: '1584302179602-e4c3d3fd629d',
    greyTee: '1618354691373-d851c5c3a990',
    blackTee: '1503342217505-b0a15ec3261c',
    skeletonTee: '1554568218-0f1715e72254',
    graphicTee: '1564584217132-2271feaeb3c5',
    hoodie: '1556905055-8f358a7a47b2',
    // Ampliación
    watchBeige: '1524592094714-0f0654e20314',
    watchRose: '1522312346375-d1a52e2b99b3',
    watchSunset: '1533139502658-0198f920d8e8',
    watchBlack: '1612817159949-195b6eb9e31a',
    leatherBelt: '1624222247344-550fb60583dc',
    wallet: '1627123424574-724758594e93',
    kidYellowCoat: '1503919545889-aef636e10ad4',
    boyCardigan: '1519238263530-99bdd11df2ea',
    kidsTeeFlatlay: '1622290291468-a28f7a7dc6a8',
    boyRedPolo: '1471286174890-9c112ffca5b4',
    babyChecked: '1514090458221-65bb69cf63e6',
    rippedJeans: '1541099649105-f69ad21f3246',
    jeansStack: '1604176354204-9268737828e4',
    skaterSkirt: '1583496661160-fb5886a0aaaa',
    pleatedSkirt: '1577900232427-18219b9166a0',
    leatherBoots: '1608256246200-53e635b5b65f',
    workBoots: '1605812860427-4024433a70fd',
    menJeansBoots: '1638247025967-b4e38f787b76',
    burgundySandals: '1562273138-f46be4ebdf33',
    monkShoes: '1533867617858-e7b97e060509',
    heroBrownLeather: '1614252369475-531eba835eb1',
    whiteSweatshirt: '1620799140408-edc6dcb6d633',
    heroSuitDark: '1610652492500-ded49ceeb378',
    sherpaDenimJacket: '1544923246-77307dd654cb',
    shearlingJacket: '1608063615781-e2ef8c73d114',
    navyBackpack: '1553062407-98eeb64c6a62',
    brownHoodie: '1578768079052-aa76e52ff62e',
    floralWrapDress: '1496747611176-843222e1e57c',
    blueMaxiDress: '1539008835657-9e8e9680c956',
    redGown: '1612336307429-8a898d10e223',
    blackRunner: '1491553895911-0055eca6402d',
    floralBlouse: '1564257631407-4deb1f99d992',
    pinkCoat: '1485462537746-965f33f7f6a7',
    whiteTeeBeard: '1586790170083-2f9ceadc732d',
    denimShorts: '1591195853828-11db59a44f6b',
    knitSweaterWoman: '1529139574466-a303027c1d8b',
    playsuit: '1475180098004-ca77a66827be',
    plaidShirt: '1618932260643-eee4a2f652a6',
    ankleBoots: '1611312449412-6cefac5dc3e4',
    heroMenDenim: '1617114919297-3c8ddb01f599',
    denimJacket: '1543076447-215ad9ba6923',
    jeansHangers: '1576995853123-5a10305d93c0',
    flatlayMen: '1544441893-675973e31985',
} as const;

// ── Atributos ─────────────────────────────────────────────────────────────
type AttrValue = { key: string; label: string; colorHex?: string };
export interface DemoAttribute {
    key: string;
    label: string;
    type: 'select' | 'color' | 'size';
    isVariant: boolean;
    values: AttrValue[];
    sizeGuide?: { columns: string[]; rows: { value: string; cells: string[] }[]; howToMeasure: string };
}

// Guías de tallas: equivalencias por región y medidas corporales (estándar europeo aproximado).
const CLOTHING_GUIDE = {
    columns: ['Internacional', 'EU', 'IT', 'UK', 'US', 'Pecho (cm)', 'Cintura (cm)', 'Cadera (cm)'],
    rows: [
        { value: 'xs', cells: ['XS', '34', '38', '6', '2', '80-84', '62-66', '88-92'] },
        { value: 's', cells: ['S', '36', '40', '8', '4', '84-88', '66-70', '92-96'] },
        { value: 'm', cells: ['M', '38', '42', '10', '6', '88-92', '70-74', '96-100'] },
        { value: 'l', cells: ['L', '40', '44', '12', '8', '92-96', '74-78', '100-104'] },
        { value: 'xl', cells: ['XL', '42', '46', '14', '10', '96-100', '78-82', '104-108'] },
    ],
    howToMeasure:
        'Pecho: mide el contorno por la parte más ancha, con la cinta horizontal bajo las axilas.\n' +
        'Cintura: mide el contorno por la parte más estrecha, por encima del ombligo.\n' +
        'Cadera: mide el contorno por la parte más ancha de la cadera, con los pies juntos.\n' +
        'Si estás entre dos tallas, elige la mayor para un ajuste más holgado.',
};

const SHOE_GUIDE = {
    columns: ['EU', 'UK', 'US mujer', 'US hombre', 'Longitud del pie (cm)'],
    rows: [
        { value: '36', cells: ['36', '3', '5.5', '4', '22.5'] },
        { value: '37', cells: ['37', '4', '6.5', '5', '23.2'] },
        { value: '38', cells: ['38', '5', '7.5', '6', '23.9'] },
        { value: '39', cells: ['39', '6', '8.5', '7', '24.6'] },
        { value: '40', cells: ['40', '6.5', '9', '7.5', '25.3'] },
        { value: '41', cells: ['41', '7.5', '10', '8.5', '26'] },
        { value: '42', cells: ['42', '8', '10.5', '9', '26.7'] },
        { value: '43', cells: ['43', '9', '11.5', '10', '27.3'] },
        { value: '44', cells: ['44', '9.5', '12', '10.5', '28'] },
    ],
    howToMeasure:
        'Apoya el talón contra una pared y marca en el suelo la punta del dedo más largo.\n' +
        'Mide la distancia de la pared a la marca: esa es la longitud de tu pie.\n' +
        'Mide al final del día, cuando el pie está más hinchado, y con el calcetín que usarás.'
};

export const DEMO_ATTRIBUTES: DemoAttribute[] = [
    {
        key: 'talla', label: 'Talla', type: 'size', isVariant: true,
        values: ['XS', 'S', 'M', 'L', 'XL'].map((t) => ({ key: t.toLowerCase(), label: t })),
        sizeGuide: CLOTHING_GUIDE,
    },
    {
        key: 'talla-calzado', label: 'Talla de calzado', type: 'size', isVariant: true,
        values: ['36', '37', '38', '39', '40', '41', '42', '43', '44'].map((t) => ({ key: t, label: t })),
        sizeGuide: SHOE_GUIDE,
    },
    {
        key: 'color', label: 'Color', type: 'color', isVariant: false,
        values: [
            { key: 'negro', label: 'Negro', colorHex: '#111111' },
            { key: 'blanco', label: 'Blanco', colorHex: '#ffffff' },
            { key: 'crudo', label: 'Crudo', colorHex: '#efe6d6' },
            { key: 'rojo', label: 'Rojo', colorHex: '#c1121f' },
            { key: 'rosa', label: 'Rosa', colorHex: '#f4b6c2' },
            { key: 'burdeos', label: 'Burdeos', colorHex: '#6d1a36' },
            { key: 'marron', label: 'Marrón', colorHex: '#7b4a2d' },
            { key: 'azul-marino', label: 'Azul marino', colorHex: '#1b2a4a' },
            { key: 'gris', label: 'Gris', colorHex: '#9aa0a6' },
            { key: 'naranja', label: 'Naranja', colorHex: '#e07a2f' },
            { key: 'lila', label: 'Lila', colorHex: '#c8a2c8' },
            { key: 'dorado', label: 'Dorado', colorHex: '#c9a227' },
            { key: 'multicolor', label: 'Multicolor', colorHex: '#999999' },
            { key: 'azul', label: 'Azul', colorHex: '#4a78b5' },
            { key: 'verde', label: 'Verde', colorHex: '#4b5d3a' },
            { key: 'beige', label: 'Beige', colorHex: '#d6c3a5' },
        ],
    },
    {
        key: 'material', label: 'Material', type: 'select', isVariant: false,
        values: ['Algodón', 'Lana', 'Seda', 'Piel', 'Lino', 'Punto', 'Denim', 'Oro 18k', 'Plata', 'Mimbre', 'Poliéster', 'Acero', 'Nailon', 'Ante']
            .map((m) => ({ key: m.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-'), label: m })),
    },
];

// ── Marcas (ficticias) ────────────────────────────────────────────────────
export const DEMO_BRANDS = [
    { slug: 'maison-valere', nombre: 'Maison Valère', descripcion: 'Casa de diseño de lujo: bolsos, calzado y accesorios con acabado artesanal.' },
    { slug: 'studio-ondina', nombre: 'Studio Ondina', descripcion: 'Siluetas fluidas y colores intensos para ocasiones especiales.' },
    { slug: 'halden-co', nombre: 'Halden & Co.', descripcion: 'Sastrería contemporánea y abrigos de lana de corte impecable.' },
    { slug: 'atelier-nordico', nombre: 'Atelier Nórdico', descripcion: 'Básicos esenciales de líneas limpias y materiales nobles.' },
    { slug: 'casa-lumen', nombre: 'Casa Lumen', descripcion: 'Punto, mimbre y estampados hechos a mano.' },
    { slug: 'vierra', nombre: 'Vierra', descripcion: 'Moda urbana con gráficos de autor.' },
    { slug: 'ossa-milano', nombre: 'Ossa Milano', descripcion: 'Piel y calzado de inspiración italiana.' },
    { slug: 'aurelia-joyas', nombre: 'Aurelia', descripcion: 'Joyería fina en oro y piedras preciosas.' },
    { slug: 'norte-denim', nombre: 'Norte Denim', descripcion: 'Denim japonés y prendas de trabajo reinterpretadas.' },
    { slug: 'kova-kids', nombre: 'Kova Kids', descripcion: 'Moda infantil cómoda, duradera y con estilo.' },
    { slug: 'tempo-relojeria', nombre: 'Tempo', descripcion: 'Relojería minimalista con movimiento automático.' },
    { slug: 'marea-studio', nombre: 'Marea Studio', descripcion: 'Prendas ligeras y estampados para la temporada de sol.' },
];

// ── Categorías (dos niveles; los nombres son únicos en toda la tienda) ────
export interface DemoCategory {
    slug: string;
    nombre: string;
    parent?: string;
    image?: string;
    order: number;
    attributes: string[]; // claves de atributo
}

export const DEMO_CATEGORIES: DemoCategory[] = [
    { slug: 'mujer', nombre: 'Mujer', image: IMG.heroCoat, order: 1, attributes: ['color', 'material'] },
    { slug: 'vestidos', nombre: 'Vestidos', parent: 'mujer', image: IMG.redMaxiDress, order: 1, attributes: ['talla', 'color', 'material'] },
    { slug: 'abrigos-y-chaquetas-mujer', nombre: 'Abrigos y chaquetas de mujer', parent: 'mujer', image: IMG.heroBurgundy, order: 2, attributes: ['talla', 'color', 'material'] },
    { slug: 'pantalones-mujer', nombre: 'Pantalones de mujer', parent: 'mujer', image: IMG.stripedTrousers, order: 3, attributes: ['talla', 'color', 'material'] },
    { slug: 'tops-y-camisetas-mujer', nombre: 'Tops y camisetas de mujer', parent: 'mujer', image: IMG.graphicTee, order: 4, attributes: ['talla', 'color', 'material'] },
    { slug: 'zapatos-mujer', nombre: 'Zapatos de mujer', parent: 'mujer', image: IMG.floralHeels, order: 5, attributes: ['talla-calzado', 'color', 'material'] },
    { slug: 'bolsos', nombre: 'Bolsos', parent: 'mujer', image: IMG.redTopHandle, order: 6, attributes: ['color', 'material'] },
    { slug: 'joyeria', nombre: 'Joyería', parent: 'mujer', image: IMG.hoopEarrings, order: 7, attributes: ['color', 'material'] },

    { slug: 'faldas', nombre: 'Faldas', parent: 'mujer', image: IMG.skaterSkirt, order: 8, attributes: ['talla', 'color', 'material'] },
    { slug: 'punto-mujer', nombre: 'Punto de mujer', parent: 'mujer', image: IMG.knitSweaterWoman, order: 9, attributes: ['talla', 'color', 'material'] },
    { slug: 'denim-mujer', nombre: 'Denim de mujer', parent: 'mujer', image: IMG.rippedJeans, order: 10, attributes: ['talla', 'color', 'material'] },

    { slug: 'hombre', nombre: 'Hombre', image: IMG.heroSuit, order: 2, attributes: ['color', 'material'] },
    { slug: 'trajes', nombre: 'Trajes', parent: 'hombre', image: IMG.suitJacket, order: 1, attributes: ['talla', 'color', 'material'] },
    { slug: 'camisas', nombre: 'Camisas', parent: 'hombre', image: IMG.dressShirt, order: 2, attributes: ['talla', 'color', 'material'] },
    { slug: 'camisetas-hombre', nombre: 'Camisetas de hombre', parent: 'hombre', image: IMG.whiteTeeMan, order: 3, attributes: ['talla', 'color', 'material'] },
    { slug: 'chaquetas-hombre', nombre: 'Chaquetas de hombre', parent: 'hombre', image: IMG.heroLeather, order: 4, attributes: ['talla', 'color', 'material'] },
    { slug: 'zapatos-hombre', nombre: 'Zapatos de hombre', parent: 'hombre', image: IMG.derbyShoes, order: 5, attributes: ['talla-calzado', 'color', 'material'] },

    { slug: 'sudaderas-y-punto-hombre', nombre: 'Sudaderas y punto de hombre', parent: 'hombre', image: IMG.brownHoodie, order: 6, attributes: ['talla', 'color', 'material'] },
    { slug: 'denim-hombre', nombre: 'Denim de hombre', parent: 'hombre', image: IMG.menJeansBoots, order: 7, attributes: ['talla', 'color', 'material'] },

    { slug: 'ninos', nombre: 'Niños', image: IMG.kidYellowCoat, order: 3, attributes: ['color', 'material'] },
    { slug: 'ropa-de-nino', nombre: 'Ropa de niño', parent: 'ninos', image: IMG.boyCardigan, order: 1, attributes: ['talla', 'color', 'material'] },
    { slug: 'ropa-de-bebe', nombre: 'Ropa de bebé', parent: 'ninos', image: IMG.babyChecked, order: 2, attributes: ['talla', 'color', 'material'] },
    { slug: 'abrigos-infantiles', nombre: 'Abrigos infantiles', parent: 'ninos', image: IMG.kidYellowCoat, order: 3, attributes: ['talla', 'color', 'material'] },

    { slug: 'accesorios', nombre: 'Accesorios', image: IMG.heroSunglasses, order: 4, attributes: ['color', 'material'] },
    { slug: 'gafas-de-sol', nombre: 'Gafas de sol', parent: 'accesorios', image: IMG.roundSunglasses, order: 1, attributes: ['color', 'material'] },
    { slug: 'relojes', nombre: 'Relojes', parent: 'accesorios', image: IMG.watchSunset, order: 2, attributes: ['color', 'material'] },
    { slug: 'cinturones', nombre: 'Cinturones', parent: 'accesorios', image: IMG.leatherBelt, order: 3, attributes: ['color', 'material'] },
    { slug: 'carteras-y-mochilas', nombre: 'Carteras y mochilas', parent: 'accesorios', image: IMG.navyBackpack, order: 4, attributes: ['color', 'material'] },
];

// ── Productos ─────────────────────────────────────────────────────────────
export interface DemoProduct {
    slug: string;
    nombre: string;
    brand: string;     // slug de marca
    category: string;  // slug de categoría
    precio: number;
    precioComparativo?: number;
    images: string[];  // ids de Unsplash
    color: string;
    material: string;
    sizes?: 'ropa' | 'calzado';
    stock?: number;    // stock por talla (o total si no tiene tallas)
    descripcion: string;
    collections: ('featured' | 'new-arrivals' | 'on-sale')[];
}

const p = (d: DemoProduct) => d;

export const DEMO_PRODUCTS: DemoProduct[] = [
    // Mujer
    p({ slug: 'vestido-midi-floral-valere', nombre: 'Vestido midi con estampado floral', brand: 'maison-valere', category: 'vestidos', precio: 890, precioComparativo: 1190, images: [IMG.floralDress], color: 'rojo', material: 'seda', sizes: 'ropa', descripcion: 'Vestido midi de seda con estampado floral, cintura marcada con cinturón y falda con vuelo.', collections: ['featured', 'on-sale'] }),
    p({ slug: 'vestido-largo-plisado-ondina', nombre: 'Vestido largo plisado', brand: 'studio-ondina', category: 'vestidos', precio: 1250, images: [IMG.redMaxiDress], color: 'rojo', material: 'poliester', sizes: 'ropa', descripcion: 'Vestido largo con falda plisada de gran caída y escote en V. Ideal para eventos.', collections: ['featured', 'new-arrivals'] }),
    p({ slug: 'abrigo-lana-burdeos-halden', nombre: 'Abrigo de lana cruzado', brand: 'halden-co', category: 'abrigos-y-chaquetas-mujer', precio: 2450, images: [IMG.heroBurgundy], color: 'burdeos', material: 'lana', sizes: 'ropa', descripcion: 'Abrigo cruzado de lana virgen con solapas anchas y forro interior de satén.', collections: ['featured', 'new-arrivals'] }),
    p({ slug: 'blazer-tartan-nordico', nombre: 'Blazer de tartán', brand: 'atelier-nordico', category: 'abrigos-y-chaquetas-mujer', precio: 1390, images: [IMG.tartanBlazer], color: 'azul-marino', material: 'lana', sizes: 'ropa', descripcion: 'Blazer oversize de cuadros tartán con hombros estructurados y bolsillos con solapa.', collections: ['new-arrivals'] }),
    p({ slug: 'poncho-punto-crudo-lumen', nombre: 'Poncho de punto calado', brand: 'casa-lumen', category: 'tops-y-camisetas-mujer', precio: 690, images: [IMG.knitPoncho], color: 'crudo', material: 'punto', sizes: 'ropa', descripcion: 'Poncho tejido a mano en punto calado con flecos en el bajo.', collections: ['new-arrivals'] }),
    p({ slug: 'pantalon-jogger-rosa-vierra', nombre: 'Pantalón jogger de satén', brand: 'vierra', category: 'pantalones-mujer', precio: 520, precioComparativo: 690, images: [IMG.pinkJoggers], color: 'rosa', material: 'poliester', sizes: 'ropa', descripcion: 'Pantalón tipo jogger de satén con pinzas y puños elásticos.', collections: ['on-sale'] }),
    p({ slug: 'pantalon-rayas-ondina', nombre: 'Pantalón palazzo a rayas', brand: 'studio-ondina', category: 'pantalones-mujer', precio: 780, images: [IMG.stripedTrousers], color: 'negro', material: 'lino', sizes: 'ropa', descripcion: 'Pantalón de pierna ancha a rayas verticales con cintura alta.', collections: ['featured'] }),
    p({ slug: 'camiseta-grafica-blanca-vierra', nombre: 'Camiseta con estampado gráfico', brand: 'vierra', category: 'tops-y-camisetas-mujer', precio: 260, images: [IMG.graphicTee], color: 'blanco', material: 'algodon', sizes: 'ropa', descripcion: 'Camiseta de algodón orgánico con estampado gráfico frontal.', collections: ['new-arrivals'] }),
    p({ slug: 'camiseta-esqueleto-vierra', nombre: 'Camiseta negra con gráfico', brand: 'vierra', category: 'tops-y-camisetas-mujer', precio: 240, precioComparativo: 320, images: [IMG.skeletonTee], color: 'negro', material: 'algodon', sizes: 'ropa', descripcion: 'Camiseta de corte relajado con gráfico serigrafiado.', collections: ['on-sale'] }),
    p({ slug: 'stilettos-florales-valere', nombre: 'Stilettos con estampado floral', brand: 'maison-valere', category: 'zapatos-mujer', precio: 1650, images: [IMG.floralHeels], color: 'multicolor', material: 'seda', sizes: 'calzado', descripcion: 'Zapatos de tacón de aguja forrados en seda estampada, puntera afilada y tacón de 10 cm.', collections: ['featured'] }),
    p({ slug: 'bolso-asa-superior-valere', nombre: 'Bolso de asa superior', brand: 'maison-valere', category: 'bolsos', precio: 3200, images: [IMG.redTopHandle], color: 'rojo', material: 'piel', stock: 6, descripcion: 'Bolso estructurado de piel lisa con asa superior, cierre metálico y correa desmontable.', collections: ['featured', 'new-arrivals'] }),
    p({ slug: 'bolso-estampado-lumen', nombre: 'Bolso tote estampado', brand: 'casa-lumen', category: 'bolsos', precio: 2100, images: [IMG.floralBag], color: 'multicolor', material: 'piel', stock: 4, descripcion: 'Bolso tote con estampado botánico pintado a mano y asas de piel.', collections: ['featured'] }),
    p({ slug: 'bolso-mimbre-lumen', nombre: 'Bolso de mimbre', brand: 'casa-lumen', category: 'bolsos', precio: 980, precioComparativo: 1290, images: [IMG.wickerBag], color: 'naranja', material: 'mimbre', stock: 8, descripcion: 'Bolso de mimbre trenzado con solapa y asa de piel natural.', collections: ['on-sale'] }),
    p({ slug: 'bolso-hombro-rosa-ossa', nombre: 'Bolso de hombro con cadena', brand: 'ossa-milano', category: 'bolsos', precio: 1450, images: [IMG.pinkShoulderBag], color: 'rosa', material: 'piel', stock: 5, descripcion: 'Bolso de hombro de piel con detalle geométrico y correa de cadena.', collections: ['new-arrivals'] }),
    // Joyería
    p({ slug: 'pulsera-oro-rosa-aurelia', nombre: 'Pulsera de oro rosa', brand: 'aurelia-joyas', category: 'joyeria', precio: 890, images: [IMG.roseBracelet], color: 'dorado', material: 'oro-18k', stock: 10, descripcion: 'Pulsera de eslabones calados en oro rosa de 18k.', collections: ['featured'] }),
    p({ slug: 'collar-luna-aurelia', nombre: 'Collar luna creciente', brand: 'aurelia-joyas', category: 'joyeria', precio: 650, images: [IMG.crescentNecklace], color: 'dorado', material: 'oro-18k', stock: 12, descripcion: 'Collar de cadena fina con colgante de luna creciente y piedra azul.', collections: ['new-arrivals'] }),
    p({ slug: 'pulsera-cadena-aurelia', nombre: 'Pulsera de cadena gruesa', brand: 'aurelia-joyas', category: 'joyeria', precio: 720, images: [IMG.chainBracelet], color: 'dorado', material: 'oro-18k', stock: 9, descripcion: 'Pulsera de cadena gruesa con cierre de mosquetón.', collections: ['new-arrivals'] }),
    p({ slug: 'aros-dorados-aurelia', nombre: 'Aros esculturales', brand: 'aurelia-joyas', category: 'joyeria', precio: 480, precioComparativo: 600, images: [IMG.hoopEarrings], color: 'dorado', material: 'oro-18k', stock: 14, descripcion: 'Pendientes de aro de diseño orgánico en baño de oro.', collections: ['on-sale'] }),
    p({ slug: 'set-anillos-aurelia', nombre: 'Set de tres anillos', brand: 'aurelia-joyas', category: 'joyeria', precio: 560, images: [IMG.goldRings], color: 'dorado', material: 'oro-18k', stock: 11, descripcion: 'Tres anillos apilables de oro pulido.', collections: [] }),
    p({ slug: 'pendientes-zafiro-aurelia', nombre: 'Pendientes de zafiro', brand: 'aurelia-joyas', category: 'joyeria', precio: 1890, images: [IMG.sapphireEarrings], color: 'azul-marino', material: 'plata', stock: 3, descripcion: 'Pendientes de plata con zafiros sintéticos y circonitas.', collections: ['featured'] }),
    // Hombre
    p({ slug: 'traje-azul-marino-halden', nombre: 'Traje de dos piezas', brand: 'halden-co', category: 'trajes', precio: 3490, images: [IMG.heroSuit, IMG.suitJacket], color: 'azul-marino', material: 'lana', sizes: 'ropa', descripcion: 'Traje de lana fría de corte slim: americana de dos botones y pantalón con pinzas.', collections: ['featured', 'new-arrivals'] }),
    p({ slug: 'camisa-blanca-halden', nombre: 'Camisa de vestir de popelín', brand: 'halden-co', category: 'camisas', precio: 590, images: [IMG.dressShirt], color: 'blanco', material: 'algodon', sizes: 'ropa', descripcion: 'Camisa de popelín de algodón con cuello italiano y puños con botón.', collections: [] }),
    p({ slug: 'chaqueta-cuero-ossa', nombre: 'Chaqueta biker de piel', brand: 'ossa-milano', category: 'chaquetas-hombre', precio: 2890, precioComparativo: 3590, images: [IMG.leatherJacket, IMG.heroLeather], color: 'negro', material: 'piel', sizes: 'ropa', descripcion: 'Chaqueta biker de piel de cordero con cremalleras asimétricas y cinturón.', collections: ['featured', 'on-sale'] }),
    p({ slug: 'bomber-marron-nordico', nombre: 'Chaqueta bomber', brand: 'atelier-nordico', category: 'chaquetas-hombre', precio: 1290, images: [IMG.bomber], color: 'marron', material: 'poliester', sizes: 'ropa', descripcion: 'Bomber ligera con acabado satinado y puños de canalé.', collections: ['new-arrivals'] }),
    p({ slug: 'camiseta-blanca-nordico', nombre: 'Camiseta esencial', brand: 'atelier-nordico', category: 'camisetas-hombre', precio: 190, images: [IMG.whiteTeeMan], color: 'blanco', material: 'algodon', sizes: 'ropa', descripcion: 'Camiseta de algodón peinado de gramaje medio y cuello redondo.', collections: [] }),
    p({ slug: 'camiseta-lila-vierra', nombre: 'Camiseta con logo bordado', brand: 'vierra', category: 'camisetas-hombre', precio: 220, images: [IMG.lilacTee], color: 'lila', material: 'algodon', sizes: 'ropa', descripcion: 'Camiseta de algodón con pequeño bordado en el pecho.', collections: ['new-arrivals'] }),
    p({ slug: 'camiseta-gris-nordico', nombre: 'Camiseta de algodón jaspeado', brand: 'atelier-nordico', category: 'camisetas-hombre', precio: 180, precioComparativo: 240, images: [IMG.greyTee], color: 'gris', material: 'algodon', sizes: 'ropa', descripcion: 'Camiseta jaspeada de tacto suave y corte regular.', collections: ['on-sale'] }),
    p({ slug: 'camiseta-negra-vierra', nombre: 'Camiseta negra con parche', brand: 'vierra', category: 'camisetas-hombre', precio: 200, images: [IMG.blackTee], color: 'negro', material: 'algodon', sizes: 'ropa', descripcion: 'Camiseta negra de algodón con parche circular en el pecho.', collections: [] }),
    p({ slug: 'sudadera-capucha-vierra', nombre: 'Sudadera con capucha', brand: 'vierra', category: 'camisetas-hombre', precio: 420, images: [IMG.hoodie], color: 'gris', material: 'algodon', sizes: 'ropa', descripcion: 'Sudadera de felpa con capucha ajustable y bolsillo canguro.', collections: ['new-arrivals'] }),
    p({ slug: 'derby-piel-halden', nombre: 'Zapatos derby de piel', brand: 'halden-co', category: 'zapatos-hombre', precio: 1190, images: [IMG.derbyShoes], color: 'marron', material: 'piel', sizes: 'calzado', descripcion: 'Zapatos derby de piel con picado, suela de cuero cosida Goodyear.', collections: ['featured'] }),
    p({ slug: 'zapatillas-chunky-ossa', nombre: 'Zapatillas chunky', brand: 'ossa-milano', category: 'zapatos-hombre', precio: 1390, images: [IMG.chunkySneakers], color: 'multicolor', material: 'piel', sizes: 'calzado', descripcion: 'Zapatillas de suela gruesa con paneles de piel y malla técnica.', collections: ['new-arrivals'] }),
    // Accesorios
    // Mujer (ampliación)
    p({ slug: 'vestido-cruzado-floral-marea', nombre: 'Vestido cruzado con estampado floral', brand: 'marea-studio', category: 'vestidos', precio: 740, images: [IMG.floralWrapDress], color: 'blanco', material: 'lino', sizes: 'ropa', descripcion: 'Vestido cruzado de lino con estampado floral, mangas abullonadas y lazada lateral.', collections: ['new-arrivals'] }),
    p({ slug: 'vestido-largo-celeste-marea', nombre: 'Vestido largo de gasa', brand: 'marea-studio', category: 'vestidos', precio: 960, precioComparativo: 1250, images: [IMG.blueMaxiDress], color: 'azul', material: 'seda', sizes: 'ropa', descripcion: 'Vestido largo de gasa con escote en V, abertura lateral y tirantes finos.', collections: ['on-sale'] }),
    p({ slug: 'vestido-noche-rojo-ondina', nombre: 'Vestido de noche asimétrico', brand: 'studio-ondina', category: 'vestidos', precio: 2350, images: [IMG.redGown], color: 'rojo', material: 'seda', sizes: 'ropa', descripcion: 'Vestido de noche de crepé con bajo asimétrico, manga larga y cola.', collections: ['featured'] }),
    p({ slug: 'mono-corto-verde-marea', nombre: 'Mono corto con cinturón', brand: 'marea-studio', category: 'vestidos', precio: 480, images: [IMG.playsuit], color: 'verde', material: 'lino', sizes: 'ropa', descripcion: 'Mono corto de lino con tirantes ajustables y cinturón a juego.', collections: [] }),
    p({ slug: 'abrigo-rosa-valere', nombre: 'Abrigo largo de paño', brand: 'maison-valere', category: 'abrigos-y-chaquetas-mujer', precio: 2690, images: [IMG.pinkCoat], color: 'rosa', material: 'lana', sizes: 'ropa', descripcion: 'Abrigo largo de paño de lana con cuello solapa y cierre de botones ocultos.', collections: ['new-arrivals', 'featured'] }),
    p({ slug: 'chaqueta-borrego-norte', nombre: 'Chaqueta de ante con borrego', brand: 'norte-denim', category: 'abrigos-y-chaquetas-mujer', precio: 1890, precioComparativo: 2390, images: [IMG.shearlingJacket], color: 'marron', material: 'ante', sizes: 'ropa', descripcion: 'Chaqueta de ante con forro y cuello de borrego sintético.', collections: ['on-sale'] }),
    p({ slug: 'blusa-bordada-marea', nombre: 'Blusa con bordado floral', brand: 'marea-studio', category: 'tops-y-camisetas-mujer', precio: 390, images: [IMG.floralBlouse], color: 'blanco', material: 'algodon', sizes: 'ropa', descripcion: 'Blusa de algodón con flores bordadas y nudo en el bajo.', collections: ['new-arrivals'] }),
    p({ slug: 'falda-vuelo-negra-ondina', nombre: 'Falda de vuelo', brand: 'studio-ondina', category: 'faldas', precio: 420, images: [IMG.skaterSkirt], color: 'negro', material: 'lana', sizes: 'ropa', descripcion: 'Falda corta de vuelo con cintura alta y caída estructurada.', collections: [] }),
    p({ slug: 'falda-plisada-ondina', nombre: 'Falda midi plisada', brand: 'studio-ondina', category: 'faldas', precio: 560, images: [IMG.pleatedSkirt], color: 'rosa', material: 'poliester', sizes: 'ropa', descripcion: 'Falda midi plisada con brillo satinado y cinturilla elástica.', collections: ['new-arrivals'] }),
    p({ slug: 'jersey-intarsia-lumen', nombre: 'Jersey de punto intarsia', brand: 'casa-lumen', category: 'punto-mujer', precio: 690, images: [IMG.knitSweaterWoman], color: 'beige', material: 'lana', sizes: 'ropa', descripcion: 'Jersey de lana merino con dibujo geométrico en intarsia.', collections: ['featured'] }),
    p({ slug: 'jeans-rotos-norte', nombre: 'Jeans de tiro alto con rotos', brand: 'norte-denim', category: 'denim-mujer', precio: 450, images: [IMG.rippedJeans], color: 'azul', material: 'denim', sizes: 'ropa', descripcion: 'Jeans de tiro alto y corte mom con rotos y parches.', collections: ['new-arrivals'] }),
    p({ slug: 'short-denim-norte', nombre: 'Short de denim', brand: 'norte-denim', category: 'denim-mujer', precio: 260, precioComparativo: 340, images: [IMG.denimShorts], color: 'azul', material: 'denim', sizes: 'ropa', descripcion: 'Short de denim desgastado con bajo enrollado.', collections: ['on-sale'] }),
    p({ slug: 'sandalias-plataforma-valere', nombre: 'Sandalias de plataforma', brand: 'maison-valere', category: 'zapatos-mujer', precio: 1150, images: [IMG.burgundySandals], color: 'burdeos', material: 'piel', sizes: 'calzado', descripcion: 'Sandalias de piel con tiras cruzadas y plataforma de corcho.', collections: [] }),
    p({ slug: 'botines-ante-ossa', nombre: 'Botines de ante', brand: 'ossa-milano', category: 'zapatos-mujer', precio: 980, images: [IMG.ankleBoots], color: 'marron', material: 'ante', sizes: 'calzado', descripcion: 'Botines de ante con cremallera lateral y tacón bajo.', collections: ['new-arrivals'] }),
    // Hombre (ampliación)
    p({ slug: 'chaqueta-denim-borrego-norte', nombre: 'Chaqueta denim con cuello de borrego', brand: 'norte-denim', category: 'chaquetas-hombre', precio: 890, images: [IMG.sherpaDenimJacket], color: 'azul-marino', material: 'denim', sizes: 'ropa', descripcion: 'Chaqueta de denim oscuro con forro y cuello de borrego.', collections: ['featured'] }),
    p({ slug: 'chaqueta-vaquera-norte', nombre: 'Chaqueta vaquera clásica', brand: 'norte-denim', category: 'chaquetas-hombre', precio: 620, images: [IMG.denimJacket], color: 'azul', material: 'denim', sizes: 'ropa', descripcion: 'Chaqueta vaquera de lavado claro con bolsillos de solapa.', collections: [] }),
    p({ slug: 'chaqueta-piel-marron-ossa', nombre: 'Chaqueta de piel acolchada', brand: 'ossa-milano', category: 'chaquetas-hombre', precio: 2650, images: [IMG.heroBrownLeather], color: 'marron', material: 'piel', sizes: 'ropa', descripcion: 'Chaqueta de piel de cordero con paneles acolchados en hombros.', collections: ['new-arrivals'] }),
    p({ slug: 'camisa-cuadros-norte', nombre: 'Camisa de franela a cuadros', brand: 'norte-denim', category: 'camisas', precio: 380, images: [IMG.plaidShirt], color: 'negro', material: 'algodon', sizes: 'ropa', descripcion: 'Camisa de franela gruesa a cuadros con dos bolsillos.', collections: ['new-arrivals'] }),
    p({ slug: 'camiseta-pesada-nordico', nombre: 'Camiseta de algodón pesado', brand: 'atelier-nordico', category: 'camisetas-hombre', precio: 210, images: [IMG.whiteTeeBeard], color: 'blanco', material: 'algodon', sizes: 'ropa', descripcion: 'Camiseta de algodón de gramaje alto y corte recto.', collections: [] }),
    p({ slug: 'sudadera-blanca-nordico', nombre: 'Sudadera de felpa', brand: 'atelier-nordico', category: 'sudaderas-y-punto-hombre', precio: 390, images: [IMG.whiteSweatshirt], color: 'blanco', material: 'algodon', sizes: 'ropa', descripcion: 'Sudadera de felpa perchada con cuello redondo y puños de canalé.', collections: ['new-arrivals'] }),
    p({ slug: 'sudadera-capucha-marron-vierra', nombre: 'Sudadera oversize con capucha', brand: 'vierra', category: 'sudaderas-y-punto-hombre', precio: 450, precioComparativo: 590, images: [IMG.brownHoodie], color: 'marron', material: 'algodon', sizes: 'ropa', descripcion: 'Sudadera oversize con capucha amplia y hombros caídos.', collections: ['on-sale'] }),
    p({ slug: 'jeans-rectos-norte', nombre: 'Jeans de corte recto', brand: 'norte-denim', category: 'denim-hombre', precio: 490, images: [IMG.menJeansBoots, IMG.jeansHangers], color: 'azul-marino', material: 'denim', sizes: 'ropa', descripcion: 'Jeans de denim selvedge de corte recto con dobladillo vuelto.', collections: ['featured'] }),
    p({ slug: 'jeans-lavado-claro-norte', nombre: 'Jeans de lavado claro', brand: 'norte-denim', category: 'denim-hombre', precio: 430, images: [IMG.jeansStack], color: 'azul', material: 'denim', sizes: 'ropa', descripcion: 'Jeans slim de lavado claro con un toque de elasticidad.', collections: [] }),
    p({ slug: 'botas-piel-halden', nombre: 'Botas de piel con cordones', brand: 'halden-co', category: 'zapatos-hombre', precio: 1490, images: [IMG.leatherBoots], color: 'marron', material: 'piel', sizes: 'calzado', descripcion: 'Botas de piel engrasada con suela de goma y cordones encerados.', collections: ['featured'] }),
    p({ slug: 'botas-trabajo-norte', nombre: 'Botas de montaña', brand: 'norte-denim', category: 'zapatos-hombre', precio: 1090, precioComparativo: 1390, images: [IMG.workBoots], color: 'marron', material: 'ante', sizes: 'calzado', descripcion: 'Botas de ante resistentes al agua con collar acolchado.', collections: ['on-sale'] }),
    p({ slug: 'zapatos-hebilla-halden', nombre: 'Zapatos de doble hebilla', brand: 'halden-co', category: 'zapatos-hombre', precio: 1290, images: [IMG.monkShoes], color: 'marron', material: 'piel', sizes: 'calzado', descripcion: 'Zapatos monk de piel pulida con doble hebilla.', collections: [] }),
    p({ slug: 'zapatillas-running-ossa', nombre: 'Zapatillas técnicas', brand: 'ossa-milano', category: 'zapatos-hombre', precio: 990, images: [IMG.blackRunner], color: 'negro', material: 'nailon', sizes: 'calzado', descripcion: 'Zapatillas de punto técnico con suela amortiguada.', collections: ['new-arrivals'] }),
    // Niños
    p({ slug: 'cardigan-nino-kova', nombre: 'Cárdigan de punto', brand: 'kova-kids', category: 'ropa-de-nino', precio: 190, images: [IMG.boyCardigan], color: 'azul-marino', material: 'punto', sizes: 'ropa', descripcion: 'Cárdigan de algodón con ribetes en contraste.', collections: ['new-arrivals'] }),
    p({ slug: 'polo-rojo-kova', nombre: 'Polo de piqué', brand: 'kova-kids', category: 'ropa-de-nino', precio: 120, images: [IMG.boyRedPolo], color: 'rojo', material: 'algodon', sizes: 'ropa', descripcion: 'Polo de piqué de algodón con cuello clásico.', collections: [] }),
    p({ slug: 'set-camisetas-kova', nombre: 'Set de camiseta y accesorios', brand: 'kova-kids', category: 'ropa-de-bebe', precio: 150, images: [IMG.kidsTeeFlatlay], color: 'blanco', material: 'algodon', sizes: 'ropa', descripcion: 'Camiseta de algodón orgánico con gorro de pompones.', collections: ['featured'] }),
    p({ slug: 'camisa-cuadros-bebe-kova', nombre: 'Camisa a cuadros de bebé', brand: 'kova-kids', category: 'ropa-de-bebe', precio: 110, precioComparativo: 150, images: [IMG.babyChecked], color: 'azul', material: 'algodon', sizes: 'ropa', descripcion: 'Camisa de algodón suave a cuadros vichy.', collections: ['on-sale'] }),
    p({ slug: 'parka-amarilla-kova', nombre: 'Parka impermeable', brand: 'kova-kids', category: 'abrigos-infantiles', precio: 280, images: [IMG.kidYellowCoat], color: 'naranja', material: 'nailon', sizes: 'ropa', descripcion: 'Parka impermeable con capucha y forro polar.', collections: ['new-arrivals'] }),
    // Accesorios (ampliación)
    p({ slug: 'reloj-correa-beige-tempo', nombre: 'Reloj de correa de piel', brand: 'tempo-relojeria', category: 'relojes', precio: 1290, images: [IMG.watchBeige], color: 'beige', material: 'acero', stock: 7, descripcion: 'Reloj de esfera blanca de 38 mm con correa de piel y movimiento de cuarzo.', collections: ['featured'] }),
    p({ slug: 'reloj-oro-rosa-tempo', nombre: 'Reloj cronógrafo oro rosa', brand: 'tempo-relojeria', category: 'relojes', precio: 1890, images: [IMG.watchRose], color: 'rosa', material: 'acero', stock: 5, descripcion: 'Cronógrafo con caja en acabado oro rosa y correa de piel.', collections: ['new-arrivals'] }),
    p({ slug: 'reloj-automatico-tempo', nombre: 'Reloj automático', brand: 'tempo-relojeria', category: 'relojes', precio: 2490, images: [IMG.watchBlack, IMG.watchSunset], color: 'negro', material: 'acero', stock: 4, descripcion: 'Reloj automático con esfera negra, cristal de zafiro y reserva de marcha de 42 h.', collections: ['featured'] }),
    p({ slug: 'cinturon-piel-halden', nombre: 'Cinturón de piel', brand: 'halden-co', category: 'cinturones', precio: 320, images: [IMG.leatherBelt], color: 'marron', material: 'piel', stock: 12, descripcion: 'Cinturón de piel curtida al vegetal con hebilla metálica.', collections: [] }),
    p({ slug: 'cartera-piel-ossa', nombre: 'Cartera de piel', brand: 'ossa-milano', category: 'carteras-y-mochilas', precio: 290, precioComparativo: 380, images: [IMG.wallet], color: 'marron', material: 'piel', stock: 10, descripcion: 'Cartera plegable de piel con ocho tarjeteros.', collections: ['on-sale'] }),
    p({ slug: 'mochila-azul-nordico', nombre: 'Mochila de nailon', brand: 'atelier-nordico', category: 'carteras-y-mochilas', precio: 540, images: [IMG.navyBackpack], color: 'azul-marino', material: 'nailon', stock: 9, descripcion: 'Mochila de nailon técnico con compartimento acolchado para portátil.', collections: ['new-arrivals'] }),
    p({ slug: 'gafas-redondas-valere', nombre: 'Gafas de sol redondas', brand: 'maison-valere', category: 'gafas-de-sol', precio: 790, images: [IMG.roundSunglasses], color: 'dorado', material: 'plata', stock: 15, descripcion: 'Gafas de sol de montura metálica redonda con lentes verdes polarizadas.', collections: ['featured'] }),
];

// ── Portada ───────────────────────────────────────────────────────────────
export const DEMO_BANNERS = [
    { title: 'Nueva temporada', subtitle: 'Abrigos, sastrería y piel de las mejores casas', destUrl: '/catalogo/mujer', image: IMG.heroCoat, order: 1 },
    { title: 'Sastrería masculina', subtitle: 'Trajes y chaquetas de corte impecable', destUrl: '/catalogo/hombre', image: IMG.heroSuit, order: 2 },
    { title: 'Niños', subtitle: 'Abrigos y básicos para los más pequeños', destUrl: '/catalogo/ninos', image: IMG.kidYellowCoat, order: 4 },
    { title: 'Hasta 30% de descuento', subtitle: 'Selección de piezas en oferta por tiempo limitado', destUrl: '/ofertas', image: IMG.colorRack, order: 3 },
];

export const DEMO_SECTIONS = [
    {
        slug: 'demo-comprar-por-categoria',
        title: 'Comprar por categoría',
        order: 1,
        blocks: [
            { title: 'Vestidos', subtitle: 'Mujer', imageUrl: IMG.redMaxiDress, linkTo: '/catalogo/vestidos' },
            { title: 'Bolsos', subtitle: 'Mujer', imageUrl: IMG.redTopHandle, linkTo: '/catalogo/bolsos' },
            { title: 'Sastrería', subtitle: 'Hombre', imageUrl: IMG.suitJacket, linkTo: '/catalogo/trajes' },
            { title: 'Joyería', subtitle: 'Fina', imageUrl: IMG.hoopEarrings, linkTo: '/catalogo/joyeria' },
        ],
    },
    {
        slug: 'demo-esenciales',
        title: 'Esenciales de la temporada',
        order: 3,
        blocks: [
            { title: 'Denim', subtitle: 'Hombre y mujer', imageUrl: IMG.heroMenDenim, linkTo: '/catalogo/denim-hombre' },
            { title: 'Relojes', subtitle: 'Accesorios', imageUrl: IMG.watchSunset, linkTo: '/catalogo/relojes' },
            { title: 'Botas', subtitle: 'Calzado', imageUrl: IMG.leatherBoots, linkTo: '/catalogo/zapatos-hombre' },
            { title: 'Niños', subtitle: 'Nueva colección', imageUrl: IMG.boyCardigan, linkTo: '/catalogo/ninos' },
        ],
    },
    {
        slug: 'demo-historias',
        title: 'Inspiración',
        order: 2,
        blocks: [
            { title: 'Lujo en punto', subtitle: 'Texturas para el entretiempo', imageUrl: IMG.knitFlatlay, linkTo: '/catalogo/tops-y-camisetas-mujer' },
            { title: 'Piel y actitud', subtitle: 'Chaquetas que lo cambian todo', imageUrl: IMG.heroLeather, linkTo: '/catalogo/chaquetas-hombre' },
            { title: 'El armario esencial', subtitle: 'Básicos que nunca fallan', imageUrl: IMG.rack, linkTo: '/catalogo' },
        ],
    },
];
