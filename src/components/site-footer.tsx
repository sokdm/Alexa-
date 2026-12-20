"use client";

// Premium footer with contact details, plus the floating WhatsApp button.
import Link from "next/link";
import { MapPin, MessageCircle, Truck } from "lucide-react";
import { useI18n } from "@/i18n";
import { Logo } from "@/components/ui";
import { CATEGORIES, SITE, digitsOnly } from "@/lib/shared";

export function WhatsAppFloat({ whatsappNumber }: { whatsappNumber: string }) {
  const { t } = useI18n();
  const href = `https://wa.me/${digitsOnly(whatsappNumber)}?text=${encodeURIComponent(t("whatsapp.greeting"))}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsapp.label")}
      className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_18px_40px_-12px_rgba(37,211,102,0.8)] transition hover:scale-105 md:bottom-8 md:right-8 md:h-16 md:w-16"
    >
      <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/40" />
      <span aria-hidden="true" className="absolute -inset-1.5 animate-pulse rounded-full border-2 border-[#25D366]/50" />
      <MessageCircle size={28} className="relative" />
    </a>
  );
}

export function SiteFooter({ whatsappNumber }: { whatsappNumber: string }) {
  const { t, locale } = useI18n();
  const year = new Date().getFullYear();
  const whatsappHref = `https://wa.me/${digitsOnly(whatsappNumber)}`;
  const linkClass = "text-ivory/70 transition hover:text-gold";

  return (
    <footer className="relative mt-28 overflow-hidden bg-ink text-ivory">
      <div className="textile-stripes pointer-events-none absolute inset-0 opacity-[0.07]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-6">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-ivory/70">{t("footer.tagline")}</p>
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold">
            <Truck size={14} aria-hidden="true" />
            {t("footer.shipping")}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("footer.shopTitle")}</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <Link href="/shop" className={linkClass}>
                {t("footer.allProducts")}
              </Link>
            </li>
            {CATEGORIES.map((category) => (
              <li key={category.slug}>
                <Link href={`/shop?category=${category.slug}`} className={linkClass}>
                  {locale === "en" ? category.en : category.es}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("footer.companyTitle")}</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <Link href="/" className={linkClass}>
                {t("nav.home")}
              </Link>
            </li>
            <li>
              <Link href="/#story" className={linkClass}>
                {t("nav.story")}
              </Link>
            </li>
            <li>
              <Link href="/#categories" className={linkClass}>
                {t("nav.categories")}
              </Link>
            </li>
            <li>
              <Link href="/cart" className={linkClass}>
                {t("nav.cart")}
              </Link>
            </li>
          </ul>
        </div>

        <div id="contact" className="scroll-mt-28">
          <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("footer.contactTitle")}</h3>
          <ul className="mt-5 space-y-4 text-sm">
            <li>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${linkClass} inline-flex items-center gap-2`}>
                <MessageCircle size={16} aria-hidden="true" />
                {t("footer.chat")}
              </a>
              <p className="mt-1 pl-6 text-xs text-ivory/50">+{digitsOnly(whatsappNumber)}</p>
            </li>
            <li>
              <a href={SITE.facebookUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {t("footer.facebook")} · Típicos Alexa
              </a>
            </li>
            <li className="inline-flex items-start gap-2 text-ivory/70">
              <MapPin size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
              {t("footer.location")}
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-ivory/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-6 text-xs text-ivory/50 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>
            © {year} Típicos Alexa. {t("footer.rights")}
          </p>
          <p>{t("footer.madeWith")}</p>
        </div>
      </div>
    </footer>
  );
}
