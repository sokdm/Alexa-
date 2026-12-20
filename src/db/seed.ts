// Seeds the store with bilingual sample products and default settings.
// Run with: npx tsx --env-file=.env src/db/seed.ts   (add --force to replace existing products)
import { count } from "drizzle-orm";
import { db, pool } from "./index";
import { products, settings } from "./schema";

const px = (id: number, ext: "jpeg" | "png" = "jpeg") =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${ext}?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800`;

type SeedProduct = {
  slug: string;
  sku: string;
  category: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  priceCents: number;
  compareAtCents: number | null;
  stockQuantity: number;
  sizes: string[];
  colors: string[];
  images: number[];
  featured: boolean;
};

const SEED: SeedProduct[] = [
  {
    slug: "red-embroidered-huipil",
    sku: "HUI-001",
    category: "huipiles-blusas",
    nameEs: "Huipil Rojo Bordado",
    nameEn: "Red Embroidered Huipil",
    descriptionEs: "Huipil de algodón rojo bordado a mano con flores y figuras tradicionales de Guatemala. Ideal para fiestas, bodas y celebraciones familiares.",
    descriptionEn: "Red cotton huipil hand-embroidered with flowers and traditional motifs from Guatemala. Perfect for parties, weddings and family celebrations.",
    priceCents: 8500,
    compareAtCents: null,
    stockQuantity: 12,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Rojo", "Multicolor"],
    images: [7205814, 36525946],
    featured: true,
  },
  {
    slug: "complete-womens-traditional-outfit",
    sku: "TRJ-001",
    category: "trajes-tipicos-completos",
    nameEs: "Traje Típico Completo de Mujer",
    nameEn: "Complete Women's Traditional Outfit",
    descriptionEs: "Conjunto completo: huipil bordado, corte tejido en telar de cintura y faja. Una pieza completa para lucir la identidad guatemalteca de principio a fin.",
    descriptionEn: "Complete set: embroidered huipil, backstrap-woven corte and faja. A full look that celebrates Guatemalan identity from head to toe.",
    priceCents: 22000,
    compareAtCents: 26000,
    stockQuantity: 4,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Magenta", "Turquesa"],
    images: [18450891, 34163162],
    featured: true,
  },
  {
    slug: "hand-woven-sash-faja",
    sku: "FAJA-001",
    category: "trajes-tipicos-completos",
    nameEs: "Faja Tejida a Mano",
    nameEn: "Hand-Woven Traditional Sash",
    descriptionEs: "Faja tejida en telar de cintura con colores vivos y diseño geométrico. Se ajusta a la cintura y completa cualquier corte o traje típico.",
    descriptionEn: "Backstrap-woven sash in vivid colors with a geometric design. It fits at the waist and completes any corte or traditional outfit.",
    priceCents: 2800,
    compareAtCents: null,
    stockQuantity: 25,
    sizes: ["ONE_SIZE"],
    colors: ["Multicolor", "Rojo"],
    images: [31776906],
    featured: false,
  },
  {
    slug: "hand-woven-multicolor-corte",
    sku: "COR-001",
    category: "cortes-faldas",
    nameEs: "Corte Multicolor Tejido a Mano",
    nameEn: "Hand-Woven Multicolor Corte",
    descriptionEs: "Corte tradicional tejido en telar de cintura con rayas multicolor. Se envuelve a la cintura y se sujeta con la faja.",
    descriptionEn: "Traditional corte woven on the backstrap loom with multicolor stripes. Wraps at the waist and is secured with the faja.",
    priceCents: 9500,
    compareAtCents: null,
    stockQuantity: 14,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Multicolor"],
    images: [37099813, 41602052],
    featured: false,
  },
  {
    slug: "blue-pink-wool-corte",
    sku: "COR-002",
    category: "cortes-faldas",
    nameEs: "Corte de Lana Azul y Rosa",
    nameEn: "Blue & Pink Wool Corte",
    descriptionEs: "Corte de lana tejido a mano en tonos azul y rosa. Abrigado y elegante para temporadas frescas.",
    descriptionEn: "Hand-woven wool corte in blue and pink tones. Warm and elegant for cooler seasons.",
    priceCents: 11000,
    compareAtCents: null,
    stockQuantity: 0,
    sizes: ["ONE_SIZE"],
    colors: ["Azul", "Rosa"],
    images: [8536228],
    featured: false,
  },
  {
    slug: "embroidered-mens-traditional-shirt",
    sku: "CAM-001",
    category: "ropa-hombre",
    nameEs: "Camisa Típica para Hombre Bordada",
    nameEn: "Embroidered Men's Traditional Shirt",
    descriptionEs: "Camisa de manga larga con bordado tradicional en el pecho y las mangas. Perfecta para bailes, graduaciones y fiestas patronales.",
    descriptionEn: "Long-sleeve shirt with traditional embroidery on the chest and sleeves. Perfect for dances, graduations and town festivals.",
    priceCents: 7000,
    compareAtCents: null,
    stockQuantity: 15,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Blanco", "Rojo"],
    images: [32830147],
    featured: false,
  },
  {
    slug: "mens-traditional-coton-shirt",
    sku: "COT-001",
    category: "ropa-hombre",
    nameEs: "Cotón Tradicional para Hombre",
    nameEn: "Men's Traditional Cotón Shirt",
    descriptionEs: "Cotón de algodón fresco con cuello clásico y detalles tejidos. Un básico cómodo para el día a día.",
    descriptionEn: "Fresh cotton cotón with a classic collar and woven details. A comfortable everyday essential.",
    priceCents: 5800,
    compareAtCents: null,
    stockQuantity: 6,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Azul", "Blanco"],
    images: [32830147],
    featured: false,
  },
  {
    slug: "girls-embroidered-huipil",
    sku: "HNI-001",
    category: "ropa-ninos",
    nameEs: "Huipil Infantil para Niña",
    nameEn: "Girl's Embroidered Huipil",
    descriptionEs: "Huipil para niña bordado a mano con flores de colores. Cómodo, suave y lleno de color para los días de fiesta.",
    descriptionEn: "Hand-embroidered huipil for girls with colorful flowers. Soft, comfortable and full of color for festive days.",
    priceCents: 4200,
    compareAtCents: null,
    stockQuantity: 20,
    sizes: ["S", "M"],
    colors: ["Rojo", "Multicolor"],
    images: [26088690],
    featured: false,
  },
  {
    slug: "boys-traditional-set",
    sku: "CNJ-001",
    category: "ropa-ninos",
    nameEs: "Conjunto Típico para Niño",
    nameEn: "Boy's Traditional Set",
    descriptionEs: "Conjunto de camisa y pantalón con detalles bordados tradicionales. Para que los pequeños luzcan su herencia en cada celebración.",
    descriptionEn: "Shirt and pants set with traditional embroidered details. Let the little ones celebrate their heritage at every event.",
    priceCents: 4800,
    compareAtCents: null,
    stockQuantity: 12,
    sizes: ["S", "M", "L"],
    colors: ["Blanco", "Azul"],
    images: [36525946],
    featured: false,
  },
  {
    slug: "quetzal-flower-perfume",
    sku: "PER-001",
    category: "perfumes",
    nameEs: "Perfume Flor de Quetzal",
    nameEn: "Quetzal Flower Perfume",
    descriptionEs: "Fragancia floral con notas de jazmín, rosa y un toque cálido de vainilla. Inspirada en los jardines de las montañas guatemaltecas.",
    descriptionEn: "Floral fragrance with jasmine, rose and a warm touch of vanilla. Inspired by the gardens of the Guatemalan highlands.",
    priceCents: 3800,
    compareAtCents: null,
    stockQuantity: 30,
    sizes: ["ONE_SIZE"],
    colors: [],
    images: [15097508],
    featured: false,
  },
  {
    slug: "antigua-aroma-perfume",
    sku: "PER-002",
    category: "perfumes",
    nameEs: "Perfume Aroma de Antigua",
    nameEn: "Antigua Aroma Perfume",
    descriptionEs: "Mezcla cítrica y fresca con naranja, lavanda y madera suave. Un aroma luminoso como las calles de Antigua Guatemala.",
    descriptionEn: "Bright citrus blend with orange, lavender and soft woods. A luminous scent inspired by the streets of Antigua Guatemala.",
    priceCents: 4200,
    compareAtCents: 5000,
    stockQuantity: 14,
    sizes: ["ONE_SIZE"],
    colors: [],
    images: [1961784],
    featured: false,
  },
  {
    slug: "14k-gold-drop-earrings",
    sku: "ORO-001",
    category: "oro-14k",
    nameEs: "Aretes de Oro 14K",
    nameEn: "14K Gold Drop Earrings",
    descriptionEs: "Aretes colgantes de oro de 14K con acabado pulido. Elegancia ligera para el día y para ocasiones especiales.",
    descriptionEn: "Dangling 14K gold earrings with a polished finish. Lightweight elegance for daytime and special occasions.",
    priceCents: 16500,
    compareAtCents: null,
    stockQuantity: 5,
    sizes: ["ONE_SIZE"],
    colors: [],
    images: [29502955, 8891953],
    featured: true,
  },
  {
    slug: "14k-gold-chain",
    sku: "ORO-002",
    category: "oro-14k",
    nameEs: "Cadena de Oro 14K",
    nameEn: "14K Gold Chain",
    descriptionEs: "Cadena de oro de 14K con eslabones finos y brillo duradero. Combina con dijes tradicionales o luce sola.",
    descriptionEn: "14K gold chain with fine links and lasting shine. Pairs beautifully with traditional pendants or worn alone.",
    priceCents: 24000,
    compareAtCents: null,
    stockQuantity: 11,
    sizes: [],
    colors: [],
    images: [29503018],
    featured: false,
  },
  {
    slug: "turquoise-stone-bracelet",
    sku: "BRZ-001",
    category: "brazaletes-piedras",
    nameEs: "Brazalete de Piedras Turquesa",
    nameEn: "Turquoise Stone Bracelet",
    descriptionEs: "Brazalete de piedras naturales en tonos turquesa, armado a mano con cuentas de colores. Cada pieza es única.",
    descriptionEn: "Natural stone bracelet in turquoise tones, hand-strung with colorful beads. Every piece is one of a kind.",
    priceCents: 3500,
    compareAtCents: null,
    stockQuantity: 25,
    sizes: ["ONE_SIZE"],
    colors: ["Turquesa", "Multicolor"],
    images: [36854161, 1212048],
    featured: true,
  },
  {
    slug: "multicolor-beaded-bracelet",
    sku: "BRZ-002",
    category: "brazaletes-piedras",
    nameEs: "Pulsera Multicolor de Cuentas",
    nameEn: "Multicolor Beaded Bracelet",
    descriptionEs: "Pulsera de cuentas y piedras de colores con un diseño alegre y ligero. Ideal para combinar con cualquier outfit.",
    descriptionEn: "Cheerful, lightweight bracelet of colorful beads and stones. Easy to pair with any outfit.",
    priceCents: 2800,
    compareAtCents: null,
    stockQuantity: 0,
    sizes: [],
    colors: ["Multicolor"],
    images: [36823004],
    featured: false,
  },
  {
    slug: "lake-atitlan-painting",
    sku: "PIN-001",
    category: "pinturas-arte",
    nameEs: "Pintura Lago de Atitlán",
    nameEn: "Lake Atitlán Painting",
    descriptionEs: "Pintura original con los colores del lago de Atitlán y sus volcanes. Pintada a mano en lienzo, lista para enmarcar.",
    descriptionEn: "Original painting with the colors of Lake Atitlán and its volcanoes. Hand-painted on canvas and ready to frame.",
    priceCents: 32000,
    compareAtCents: null,
    stockQuantity: 1,
    sizes: [],
    colors: [],
    images: [16484119, 17295763],
    featured: true,
  },
];

async function main() {
  const force = process.argv.includes("--force");
  const [{ value: existing }] = await db.select({ value: count() }).from(products);

  if (existing > 0 && !force) {
    console.log(`Products already present (${existing}). Re-run with --force to replace them.`);
  } else {
    if (force) await db.delete(products);
    const rows = SEED.map((item) => ({
      slug: item.slug,
      sku: item.sku,
      category: item.category,
      nameEs: item.nameEs,
      nameEn: item.nameEn,
      descriptionEs: item.descriptionEs,
      descriptionEn: item.descriptionEn,
      priceCents: item.priceCents,
      compareAtCents: item.compareAtCents,
      stockQuantity: item.stockQuantity,
      stockOverride: "auto",
      sizes: item.sizes,
      colors: item.colors,
      images: item.images.map((id, index) => ({ url: px(id, index === 99 ? "png" : "jpeg"), publicId: null })),
      featured: item.featured,
      active: true,
    }));
    await db.insert(products).values(rows);
    console.log(`Seeded ${rows.length} products.`);
  }

  await db
    .insert(settings)
    .values({
      id: 1,
      whatsappNumber: "12524238075",
      announcementEs: "Envíos a todo USA · Confirma tu pedido por WhatsApp",
      announcementEn: "Shipping across the USA · Confirm your order on WhatsApp",
    })
    .onConflictDoNothing();
  console.log("Store settings ready.");

  await pool.end();
}

main().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
