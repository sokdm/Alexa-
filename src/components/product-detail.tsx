"use client";

// Product detail: gallery, sizes, colors, quantity, stock badge, add to cart, WhatsApp question, related items.
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Feather, MessageCircle, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { useI18n } from "@/i18n";
import { cartKey, useCart } from "@/store/cart";
import { useToast } from "@/components/providers";
import { ProductCard, StockBadge } from "@/components/product-card";
import { Reveal, buttonClass } from "@/components/ui";
import {
  cn,
  colorHex,
  digitsOnly,
  getCategory,
  localizedDescription,
  localizedName,
  maxPurchaseQuantity,
  sizeLabel,
  type ProductView,
} from "@/lib/shared";

export function ProductDetail({
  product,
  related,
  whatsappNumber,
}: {
  product: ProductView;
  related: ProductView[];
  whatsappNumber: string;
}) {
  const { t, locale, money } = useI18n();
  const { addItem } = useCart();
  const { toast } = useToast();
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [attempted, setAttempted] = useState(false);

  const name = localizedName(product, locale);
  const description = localizedDescription(product, locale);
  const category = getCategory(product.category);
  const categoryLabel = category ? (locale === "en" ? category.en : category.es) : "";
  const maxQuantity = maxPurchaseQuantity(product.stockQuantity, product.stockStatus);
  const soldOut = maxQuantity === 0;
  const hasCompare = product.compareAtCents !== null && product.compareAtCents > product.priceCents;
  const savePercent = hasCompare ? Math.round((1 - product.priceCents / (product.compareAtCents ?? 1)) * 100) : 0;
  const images = product.images;
  const missingSize = product.sizes.length > 0 && !size;
  const missingColor = product.colors.length > 0 && !color;
  const whatsappHref = `https://wa.me/${digitsOnly(whatsappNumber)}?text=${encodeURIComponent(
    t("product.whatsappMessage", { name, sku: product.sku }),
  )}`;

  const addToCart = () => {
    setAttempted(true);
    if (soldOut || missingSize || missingColor) return;
    addItem({
      key: cartKey(product.id, size, color),
      productId: product.id,
      slug: product.slug,
      nameEs: product.nameEs,
      nameEn: product.nameEn,
      sku: product.sku,
      image: images[0]?.url ?? null,
      priceCents: product.priceCents,
      size,
      color,
      quantity,
      maxQuantity,
    });
    toast(t("cart.added"));
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-8 md:px-8 md:pt-14">
      <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-semibold text-ink/60 transition hover:text-magenta">
        <ArrowLeft size={16} aria-hidden="true" />
        {t("product.backToShop")}
      </Link>

      <div className="mt-8 grid gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <div className="space-y-4">
            <div
              className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_70px_-40px_rgba(28,15,22,0.5)]"
              aria-label={t("product.gallery")}
            >
              <AnimatePresence mode="wait">
                {images[activeImage] ? (
                  <motion.div
                    key={images[activeImage].url}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={images[activeImage].url}
                      alt={name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </motion.div>
                ) : (
                  <div className="absolute inset-0 bg-linear-to-br from-magenta/20 via-gold/20 to-turquoise/30" />
                )}
              </AnimatePresence>
              <div className="absolute left-4 top-4">
                <StockBadge status={product.stockStatus} />
              </div>
            </div>
            {images.length > 1 ? (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <button
                    key={`${image.url}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={t("product.showImage", { number: index + 1 })}
                    aria-current={index === activeImage}
                    className={cn(
                      "relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition",
                      index === activeImage ? "border-magenta" : "border-transparent opacity-70 hover:opacity-100",
                    )}
                  >
                    <Image src={image.url} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </Reveal>

        <Reveal delay={0.1} className="flex flex-col">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-turquoise">{categoryLabel}</p>
          <h1 className="mt-3 font-display text-4xl leading-[1.05] text-ink md:text-5xl">{name}</h1>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-3xl text-ink">{money(product.priceCents)}</span>
            {hasCompare ? (
              <>
                <span className="text-lg text-ink/40 line-through">{money(product.compareAtCents ?? 0)}</span>
                <span className="rounded-full bg-magenta/10 px-3 py-1 text-xs font-bold text-magenta">
                  {t("product.save", { percent: savePercent })}
                </span>
              </>
            ) : null}
          </div>

          <div className="mt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">{t("product.description")}</h2>
            <p className="mt-3 text-base leading-relaxed text-ink/70">{description}</p>
          </div>

          <div className="mt-8 space-y-7 border-t border-ink/10 pt-8">
            {product.sizes.length > 0 ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">{t("product.size")}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.sizes.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setSize(code)}
                      aria-pressed={size === code}
                      className={cn(
                        "min-w-14 rounded-full border px-5 py-2.5 text-sm font-semibold transition",
                        size === code ? "border-magenta bg-magenta text-white" : "border-ink/15 bg-white text-ink hover:border-magenta",
                      )}
                    >
                      {sizeLabel(code, locale)}
                    </button>
                  ))}
                </div>
                {attempted && missingSize ? <p className="mt-2 text-sm text-red-600">{t("product.selectSize")}</p> : null}
              </div>
            ) : null}

            {product.colors.length > 0 ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">
                  {t("product.color")}
                  {color ? `: ${color}` : ""}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.colors.map((option) => {
                    const hex = colorHex(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setColor(option)}
                        aria-pressed={color === option}
                        className={cn(
                          "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition",
                          color === option ? "border-magenta bg-magenta/5 text-magenta" : "border-ink/15 bg-white text-ink hover:border-magenta",
                        )}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-ink/20"
                          style={{ backgroundColor: hex ?? "#d6d3d1" }}
                          aria-hidden="true"
                        />
                        {option}
                      </button>
                    );
                  })}
                </div>
                {attempted && missingColor ? <p className="mt-2 text-sm text-red-600">{t("product.selectColor")}</p> : null}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">{t("product.quantity")}</p>
                <div className="mt-3 flex items-center rounded-full border border-ink/15 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    disabled={quantity <= 1}
                    aria-label="-"
                    className="flex h-12 w-12 items-center justify-center text-ink transition hover:text-magenta disabled:opacity-30"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="min-w-10 text-center font-semibold" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.min(Math.max(1, maxQuantity), value + 1))}
                    disabled={soldOut || quantity >= maxQuantity}
                    aria-label="+"
                    className="flex h-12 w-12 items-center justify-center text-ink transition hover:text-magenta disabled:opacity-30"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
              {product.stockStatus === "low_stock" && product.stockQuantity > 0 ? (
                <p className="text-sm font-semibold text-amber-700">{t("stock.lowStockCount", { count: product.stockQuantity })}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={addToCart}
                disabled={soldOut}
                className={cn(buttonClass("primary", "lg"), "flex-1")}
              >
                <ShoppingBag size={18} aria-hidden="true" />
                {soldOut ? t("stock.soldOut") : t("product.addToCart")}
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonClass("ghost", "lg"), "flex-1")}
              >
                <MessageCircle size={18} aria-hidden="true" />
                {t("product.askWhatsapp")}
              </a>
            </div>

            <ul className="grid gap-3 text-sm text-ink/70 sm:grid-cols-2">
              <li className="flex items-center gap-3">
                <Feather size={18} className="text-magenta" aria-hidden="true" />
                {t("product.handmadeNote")}
              </li>
              <li className="flex items-center gap-3">
                <Truck size={18} className="text-turquoise" aria-hidden="true" />
                {t("product.shippingNote")}
              </li>
            </ul>
            <p className="text-xs text-ink/50">
              {t("product.sku")}: {product.sku}
            </p>
          </div>
        </Reveal>
      </div>

      {related.length > 0 ? (
        <section className="mt-28">
          <h2 className="font-display text-3xl text-ink md:text-4xl">{t("product.related")}</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
            {related.map((item, index) => (
              <ProductCard key={item.id} product={item} index={index} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
