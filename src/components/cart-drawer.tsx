"use client";

// Slide-in cart drawer: edit quantities, remove items, see subtotal, continue to checkout.
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useI18n } from "@/i18n";
import { useCart } from "@/store/cart";
import { useToast } from "@/components/providers";
import { buttonClass } from "@/components/ui";
import { cn, sizeLabel } from "@/lib/shared";

export function CartDrawer() {
  const { t, money, locale } = useI18n();
  const { items, isOpen, closeCart, setQuantity, removeItem, subtotalCents, count } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, closeCart]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-[75]">
          <motion.button
            type="button"
            aria-label={t("common.close")}
            onClick={closeCart}
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t("cart.drawerTitle")}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <div>
                <p className="font-display text-2xl text-ink">{t("cart.drawerTitle")}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-ink/50">
                  {count === 1 ? t("cart.item") : t("cart.items", { count })}
                </p>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label={t("common.close")}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white text-ink transition hover:border-magenta hover:text-magenta"
              >
                <X size={18} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-magenta/10 text-magenta">
                  <ShoppingBag size={32} />
                </div>
                <p className="font-display text-2xl text-ink">{t("cart.empty")}</p>
                <p className="text-sm text-ink/60">{t("cart.emptyText")}</p>
                <Link href="/shop" onClick={closeCart} className={buttonClass("primary")}>
                  {t("cart.continueShopping")}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
                  {items.map((item) => {
                    const name = locale === "en" ? item.nameEn : item.nameEs;
                    return (
                      <li key={item.key} className="flex gap-4">
                        <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-white">
                          {item.image ? (
                            <Image src={item.image} alt={name} fill sizes="96px" className="object-cover" />
                          ) : (
                            <div className="h-full w-full bg-linear-to-br from-magenta/20 via-gold/20 to-turquoise/30" />
                          )}
                        </div>
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-display text-lg leading-snug text-ink">{name}</p>
                            <button
                              type="button"
                              onClick={() => {
                                removeItem(item.key);
                                toast(t("cart.removed"), "info");
                              }}
                              aria-label={t("cart.remove")}
                              className="rounded-full p-1.5 text-ink/40 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          <p className="mt-1 text-xs text-ink/55">
                            {item.size ? `${t("cart.sizeLabel")}: ${sizeLabel(item.size, locale)}` : null}
                            {item.size && item.color ? " · " : null}
                            {item.color ? `${t("cart.colorLabel")}: ${item.color}` : null}
                          </p>
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="flex items-center rounded-full border border-ink/15 bg-white">
                              <button
                                type="button"
                                onClick={() => setQuantity(item.key, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                                aria-label="-"
                                className="flex h-9 w-9 items-center justify-center text-ink transition hover:text-magenta disabled:opacity-30"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="min-w-8 text-center text-sm font-semibold" aria-live="polite">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQuantity(item.key, item.quantity + 1)}
                                disabled={item.quantity >= item.maxQuantity}
                                aria-label="+"
                                className="flex h-9 w-9 items-center justify-center text-ink transition hover:text-magenta disabled:opacity-30"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                            <p className="font-semibold text-ink">{money(item.priceCents * item.quantity)}</p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="space-y-4 border-t border-ink/10 bg-white/70 px-6 py-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold uppercase tracking-[0.2em] text-ink/60">
                      {t("cart.subtotal")}
                    </span>
                    <span className={cn("font-display text-2xl text-ink")}>{money(subtotalCents)}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink/55">{t("cart.shippingNote")}</p>
                  <Link href="/checkout" onClick={closeCart} className={cn(buttonClass("primary", "lg"), "w-full")}>
                    {t("cart.checkout")}
                  </Link>
                  <Link href="/cart" onClick={closeCart} className="block text-center text-sm font-semibold text-magenta underline-offset-4 hover:underline">
                    {t("cart.viewCart")}
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
