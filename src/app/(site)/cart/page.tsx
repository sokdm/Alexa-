"use client";

// Dedicated cart page: edit quantities and sizes, remove items, see totals, continue to checkout.
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n";
import { useCart } from "@/store/cart";
import { useToast } from "@/components/providers";
import { buttonClass } from "@/components/ui";
import { cn, sizeLabel } from "@/lib/shared";

export default function CartPage() {
  const { t, locale, money } = useI18n();
  const { items, count, subtotalCents, hydrated, setQuantity, removeItem } = useCart();
  const { toast } = useToast();

  if (!hydrated) {
    return <div className="mx-auto max-w-7xl px-5 py-32 text-center text-sm text-ink/50">{t("common.loading")}</div>;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-5 py-28 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-magenta/10 text-magenta">
          <ShoppingBag size={36} aria-hidden="true" />
        </div>
        <h1 className="font-display text-4xl text-ink">{t("cart.empty")}</h1>
        <p className="text-ink/60">{t("cart.emptyText")}</p>
        <Link href="/shop" className={buttonClass("primary", "lg")}>
          {t("cart.continueShopping")}
        </Link>
      </div>
    );
  }

  const stockWarning = items.some((item) => item.quantity > item.maxQuantity);

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 md:px-8 md:pt-16">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-magenta">{t("cart.eyebrow")}</p>
      <h1 className="mt-3 font-display text-5xl leading-none text-ink">{t("cart.title")}</h1>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-5">
          {items.map((item) => {
            const name = locale === "en" ? item.nameEn : item.nameEs;
            return (
              <li key={item.key} className="flex gap-5 rounded-[1.75rem] bg-white p-4 shadow-sm md:p-5">
                <Link href={`/product/${item.slug}`} className="relative h-36 w-28 shrink-0 overflow-hidden rounded-2xl bg-ivory md:h-40 md:w-32">
                  {item.image ? (
                    <Image src={item.image} alt={name} fill sizes="128px" className="object-cover" />
                  ) : (
                    <div className="h-full w-full bg-linear-to-br from-magenta/20 via-gold/20 to-turquoise/30" />
                  )}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <Link href={`/product/${item.slug}`} className="font-display text-xl leading-snug text-ink transition hover:text-magenta md:text-2xl">
                        {name}
                      </Link>
                      <p className="mt-1 text-xs uppercase tracking-[0.15em] text-ink/50">{item.sku}</p>
                      <p className="mt-2 text-sm text-ink/65">
                        {item.size ? `${t("cart.sizeLabel")}: ${sizeLabel(item.size, locale)}` : null}
                        {item.size && item.color ? " · " : null}
                        {item.color ? `${t("cart.colorLabel")}: ${item.color}` : null}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        removeItem(item.key);
                        toast(t("cart.removed"), "info");
                      }}
                      aria-label={t("cart.remove")}
                      className="flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-ink/50 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      <span className="hidden sm:inline">{t("cart.remove")}</span>
                    </button>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4">
                    <div className="flex items-center rounded-full border border-ink/15 bg-white">
                      <button
                        type="button"
                        onClick={() => setQuantity(item.key, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="-"
                        className="flex h-10 w-10 items-center justify-center text-ink transition hover:text-magenta disabled:opacity-30"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="min-w-9 text-center text-sm font-semibold" aria-live="polite">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.key, item.quantity + 1)}
                        disabled={item.quantity >= item.maxQuantity}
                        aria-label="+"
                        className="flex h-10 w-10 items-center justify-center text-ink transition hover:text-magenta disabled:opacity-30"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-ink">{money(item.priceCents * item.quantity)}</p>
                      {item.quantity > 1 ? <p className="text-xs text-ink/50">{money(item.priceCents)} c/u</p> : null}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="h-fit rounded-[2rem] border border-ink/10 bg-white p-7 shadow-sm lg:sticky lg:top-28">
          <h2 className="font-display text-2xl text-ink">{t("cart.summary")}</h2>
          <div className="mt-6 flex items-center justify-between text-sm text-ink/70">
            <span>
              {t("cart.subtotal")} ({count})
            </span>
            <span className="font-semibold text-ink">{money(subtotalCents)}</span>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-4">
            <span className="font-semibold text-ink">{t("cart.total")}</span>
            <span className="font-display text-3xl text-ink">{money(subtotalCents)}</span>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink/55">{t("cart.shippingNote")}</p>
          {stockWarning ? <p className="mt-3 text-sm text-red-600">{t("cart.stockWarning")}</p> : null}
          <Link href="/checkout" className={cn(buttonClass("primary", "lg"), "mt-6 w-full")}>
            {t("cart.checkout")}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/shop" className="mt-4 block text-center text-sm font-semibold text-magenta hover:underline">
            {t("cart.continueShopping")}
          </Link>
          <p className="mt-6 text-xs text-ink/50">{t("cart.clearNote")}</p>
        </aside>
      </div>
    </div>
  );
}
