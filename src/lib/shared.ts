// Client-safe constants and helpers shared by server and browser code.

export const CATEGORIES = [
  { slug: "trajes-tipicos-completos", es: "Trajes Típicos Completos", en: "Complete Traditional Outfits", num: "01" },
  { slug: "huipiles-blusas", es: "Huipiles y Blusas Típicas", en: "Huipiles & Traditional Blouses", num: "02" },
  { slug: "cortes-faldas", es: "Cortes y Faldas", en: "Cortes & Skirts", num: "03" },
  { slug: "ropa-hombre", es: "Ropa para Hombre", en: "Men's Clothing", num: "04" },
  { slug: "ropa-ninos", es: "Ropa para Niñas / Niños", en: "Girls' & Boys' Clothing", num: "05" },
  { slug: "perfumes", es: "Perfumes", en: "Perfumes", num: "06" },
  { slug: "oro-14k", es: "Oro de 14K", en: "14K Gold", num: "07" },
  { slug: "brazaletes-piedras", es: "Brazaletes de Piedras", en: "Stone Bracelets", num: "08" },
  { slug: "pinturas-arte", es: "Pinturas y Arte", en: "Paintings & Art", num: "09" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];
export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];

export function getCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export const SIZE_CODES = ["S", "M", "L", "XL", "ONE_SIZE"] as const;
export type SizeCode = (typeof SIZE_CODES)[number];

export function sizeLabel(code: string, locale: "es" | "en"): string {
  if (code === "ONE_SIZE") return locale === "es" ? "Talla Única" : "One Size";
  return code;
}

export const STOCK_OVERRIDES = ["auto", "in_stock", "low_stock", "out_of_stock"] as const;
export type StockOverride = (typeof STOCK_OVERRIDES)[number];
export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

// Auto rule: 0 = out of stock, 1-10 = low stock, more than 10 = in stock.
// Exactly 10 is not assigned in the brief, so it is treated as low stock.
export const LOW_STOCK_THRESHOLD = 10;

export function getStockStatus(quantity: number, override: StockOverride = "auto"): StockStatus {
  if (override !== "auto") return override;
  if (quantity <= 0) return "out_of_stock";
  if (quantity <= LOW_STOCK_THRESHOLD) return "low_stock";
  return "in_stock";
}

export function maxPurchaseQuantity(quantity: number, status: StockStatus): number {
  if (status === "out_of_stock") return 0;
  return quantity > 0 ? Math.min(quantity, 99) : 99;
}

export const COLOR_HEX: Record<string, string> = {
  rojo: "#C8102E",
  red: "#C8102E",
  magenta: "#C8104D",
  turquesa: "#0E9A97",
  turquoise: "#0E9A97",
  morado: "#7C2AED",
  purple: "#7C2AED",
  dorado: "#D9A441",
  gold: "#D9A441",
  naranja: "#FF6B35",
  orange: "#FF6B35",
  negro: "#1C0F16",
  black: "#1C0F16",
  blanco: "#FFFFFF",
  white: "#FFFFFF",
  azul: "#2563EB",
  blue: "#2563EB",
  verde: "#16A34A",
  green: "#16A34A",
  amarillo: "#FACC15",
  yellow: "#FACC15",
  rosa: "#F472B6",
  pink: "#F472B6",
  cafe: "#7C4A2D",
  brown: "#7C4A2D",
};

export function colorHex(name: string): string | null {
  const key = normalizeText(name);
  return COLOR_HEX[key] ?? null;
}

export const MEDIA = {
  hero: "https://images.pexels.com/photos/18450891/pexels-photo-18450891.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
  heroSecondary: "https://images.pexels.com/photos/34163162/pexels-photo-34163162.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
  market: "https://images.pexels.com/photos/26088690/pexels-photo-26088690.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  weaver: "https://images.pexels.com/photos/37099813/pexels-photo-37099813.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
  loom: "https://images.pexels.com/photos/20453593/pexels-photo-20453593.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  gold: "https://images.pexels.com/photos/29502955/pexels-photo-29502955.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  bracelets: "https://images.pexels.com/photos/36854161/pexels-photo-36854161.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  perfume: "https://images.pexels.com/photos/15097508/pexels-photo-15097508.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
  art: "https://images.pexels.com/photos/16484119/pexels-photo-16484119.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
  men: "https://images.pexels.com/photos/8536233/pexels-photo-8536233.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
  kids: "https://images.pexels.com/photos/8638402/pexels-photo-8638402.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
} as const;

export const SITE = {
  name: "Típicos Alexa",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  whatsappFallback: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "12524238075",
  facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "https://www.facebook.com/",
};

export type ProductImageView = { url: string; publicId: string | null };

export type ProductView = {
  id: string;
  slug: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  category: string;
  priceCents: number;
  compareAtCents: number | null;
  sku: string;
  stockQuantity: number;
  stockOverride: StockOverride;
  stockStatus: StockStatus;
  sizes: string[];
  colors: string[];
  images: ProductImageView[];
  featured: boolean;
  active: boolean;
  createdAt: string;
};

export function localizedName(p: { nameEs: string; nameEn: string }, locale: "es" | "en") {
  return locale === "en" ? p.nameEn : p.nameEs;
}

export function localizedDescription(p: { descriptionEs: string; descriptionEn: string }, locale: "es" | "en") {
  return locale === "en" ? p.descriptionEn : p.descriptionEs;
}

export function formatMoney(cents: number, locale: "es" | "en" = "es"): string {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "es-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function normalizeText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function slugify(value: string): string {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
