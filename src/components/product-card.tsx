"use client";

// Product card with hover lift, image zoom, stock badge, and a quick add-to-cart reveal.
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useI18n } from "@/i18n";
import { cartKey, useCart } from "@/store/cart";
import { cn, getCategory, localizedName, maxPurchaseQuantity, type ProductView, type StockStatus } from "@/lib/shared";

export function StockBadge({ status }: { status: StockStatus }) {
  const { t } = useI18n();
  const tones: Record<StockStatus, string> = {
    in_stock: "border-emerald-200 bg-emerald-50 text-emerald-700",
    low_stock: "border-amber-300 bg-amber-50 text-amber-800",
    out_of_stock: "border-red-200 bg-red-50 text-red-700",
  };
  const dots: Record<StockStatus, string> = {
    in_stock: "bg-emerald-500",
    low_stock: "bg-amber-500",
    out_of_stock: "bg-red-500",
  };
  const label =
    status === "in_stock" ? t("stock.inStock") : status === "low_stock" ? t("stock.lowStock") : t("stock.outOfStock");
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-wider backdrop-blur",
        tones[status],
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dots[status])} aria-hidden="true" />
      {label}
    </span>
  );
}

export function ProductCard({ product, index = 0 }: { product: ProductView; index?: number }) {
  const { t, money, locale } = useI18n();
  const { addItem } = useCart();
  const router = useRouter();

  const name = localizedName(product, locale);
  const image = product.images[0]?.url ?? null;
  const category = getCategory(product.category);
  const categoryLabel = category ? (locale === "en" ? category.en : category.es) : "";
  const soldOut = product.stockStatus === "out_of_stock";
  const needsOptions = product.sizes.length > 0 || product.colors.length > 0;
  const hasCompare = product.compareAtCents !== null && product.compareAtCents > product.priceCents;
  const discount = hasCompare ? Math.round((1 - product.priceCents / (product.compareAtCents ?? 1)) * 100) : 0;
  const href = `/product/${product.slug}`;

  const quickAdd = () => {
    if (soldOut) return;
    if (needsOptions) {
      router.push(href);
      return;
    }
    addItem({
      key: cartKey(product.id, null, null),
      productId: product.id,
      slug: product.slug,
      nameEs: product.nameEs,
      nameEn: product.nameEn,
      sku: product.sku,
      image,
      priceCents: product.priceCents,
      size: null,
      color: null,
      quantity: 1,
      maxQuantity: maxPurchaseQuantity(product.stockQuantity, product.stockStatus),
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group flex h-full flex-col"
    >
      <div className="relative overflow-hidden rounded-[1.75rem] bg-white shadow-[0_18px_40px_-28px_rgba(28,15,22,0.45)] transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_30px_60px_-30px_rgba(200,16,77,0.45)]">
        <Link href={href} className="relative block aspect-[4/5] overflow-hidden bg-ivory" aria-label={name}>
          {image ? (
            <Image
              src={image}
              alt={name}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
              className="object-cover transition duration-[1200ms] ease-out group-hover:scale-110"
            />
          ) : (
            <div className="h-full w-full bg-linear-to-br from-magenta/20 via-gold/20 to-turquoise/30" />
          )}
          <div className="absolute left-3 top-3">
            <StockBadge status={product.stockStatus} />
          </div>
          {discount > 0 ? (
            <span className="absolute right-3 top-3 rounded-full bg-magenta px-2.5 py-1 text-[0.65rem] font-bold text-white">
              -{discount}%
            </span>
          ) : null}
        </Link>
        <button
          type="button"
          onClick={quickAdd}
          disabled={soldOut}
          className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-full bg-ink/90 px-4 py-3 text-sm font-semibold text-ivory opacity-100 backdrop-blur transition duration-500 disabled:opacity-40 max-md:translate-y-0 md:translate-y-[140%] md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
        >
          <ShoppingBag size={16} aria-hidden="true" />
          {soldOut ? t("stock.soldOut") : needsOptions ? t("product.viewDetails") : t("product.quickAdd")}
        </button>
      </div>
      <div className="mt-4 flex flex-1 flex-col px-1">
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.25em] text-turquoise">{categoryLabel}</p>
        <Link
          href={href}
          className="mt-1 font-display text-lg leading-snug text-ink transition group-hover:text-magenta md:text-xl"
        >
          {name}
        </Link>
        <div className="mt-auto flex flex-wrap items-baseline gap-2 pt-2">
          <span className="text-base font-bold text-ink">{money(product.priceCents)}</span>
          {hasCompare ? (
            <span className="text-sm text-ink/40 line-through">{money(product.compareAtCents ?? 0)}</span>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}
