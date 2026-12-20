"use client";

// Sticky header: logo, desktop nav, globe translator, search, cart badge, and mobile menu.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Globe, Menu, Search, ShoppingBag, X } from "lucide-react";
import { LOCALES, useI18n } from "@/i18n";
import { useCart } from "@/store/cart";
import { Logo, buttonClass } from "@/components/ui";
import { cn } from "@/lib/shared";

const NAV_LINKS = [
  { href: "/", key: "nav.home" },
  { href: "/shop", key: "nav.shop" },
  { href: "/#categories", key: "nav.categories" },
  { href: "/#story", key: "nav.story" },
  { href: "/#contact", key: "nav.contact" },
] as const;

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LOCALES.find((option) => option.code === locale) ?? LOCALES[0];

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={t("nav.switchLanguage")}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex h-11 items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-3 text-sm font-semibold text-ink transition hover:border-magenta hover:text-magenta"
      >
        <Globe size={18} aria-hidden="true" />
        <span>{current.short}</span>
      </button>
      <AnimatePresence>
        {open ? (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 z-[90] mt-2 w-48 overflow-hidden rounded-2xl border border-gold/30 bg-white p-1.5 shadow-2xl"
          >
            <li className="px-3 pb-1 pt-2 text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-ink/50">
              {t("lang.title")}
            </li>
            {LOCALES.map((option) => (
              <li key={option.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={option.code === locale}
                  onClick={() => {
                    setLocale(option.code);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition",
                    option.code === locale ? "bg-magenta/10 text-magenta" : "text-ink hover:bg-ivory",
                  )}
                >
                  {option.label}
                  {option.code === locale ? <Check size={16} /> : null}
                </button>
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    router.push(term ? `/shop?q=${encodeURIComponent(term)}` : "/shop");
    onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/70 px-4 pt-28 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -24, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-2xl rounded-[2rem] bg-ivory p-6 shadow-2xl md:p-8"
      >
        <div className="flex items-center justify-between">
          <p className="font-display text-2xl text-ink">{t("search.title")}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="rounded-full p-2 text-ink/60 transition hover:bg-ink/5"
          >
            <X size={20} />
          </button>
        </div>
        <div className="mt-6 flex items-center gap-3 rounded-full border border-ink/15 bg-white px-5 py-3 focus-within:border-magenta">
          <Search className="shrink-0 text-magenta" size={20} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("search.placeholder")}
            aria-label={t("search.submit")}
            className="w-full bg-transparent text-base text-ink outline-none placeholder:text-ink/40"
          />
          <button type="submit" className={buttonClass("primary")}>
            {t("search.submit")}
          </button>
        </div>
        <p className="mt-3 text-xs text-ink/50">{t("search.hint")}</p>
      </motion.form>
    </motion.div>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <motion.div
      className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-ivory px-6 pb-10 pt-6"
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="flex items-center justify-between">
        <Logo />
        <button
          type="button"
          onClick={onClose}
          aria-label={t("nav.close")}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white"
        >
          <X size={20} />
        </button>
      </div>
      <nav className="mt-12 flex flex-col">
        {NAV_LINKS.map((link, index) => (
          <motion.div
            key={link.href}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + index * 0.06, duration: 0.5 }}
          >
            <Link
              href={link.href}
              onClick={onClose}
              className="block border-b border-ink/10 py-4 font-display text-3xl text-ink transition hover:text-magenta"
            >
              {t(link.key)}
            </Link>
          </motion.div>
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-5 pt-10">
        <LanguageSwitcher />
        <Link href="/shop" onClick={onClose} className={buttonClass("primary", "lg")}>
          {t("hero.shopNow")}
        </Link>
      </div>
    </motion.div>
  );
}

export function SiteHeader({
  announcementEs,
  announcementEn,
}: {
  announcementEs: string;
  announcementEn: string;
}) {
  const { t, locale } = useI18n();
  const { count, openCart } = useCart();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const announcement = locale === "en" ? announcementEn : announcementEs;
  const closeSearch = () => setSearchOpen(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      {announcement ? (
        <div className="bg-magenta px-4 py-2 text-center text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-white">
          {announcement}
        </div>
      ) : null}
      <header
        className={cn(
          "sticky top-0 z-50 transition-all duration-500",
          scrolled
            ? "border-b border-gold/25 bg-ivory/85 shadow-[0_10px_30px_-18px_rgba(28,15,22,0.35)] backdrop-blur-xl"
            : "bg-ivory/60 backdrop-blur-sm",
        )}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
          <Link href="/" aria-label={t("nav.home")} className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : link.href === "/shop" ? pathname.startsWith("/shop") : false;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "group relative text-sm font-semibold tracking-wide transition",
                    active ? "text-magenta" : "text-ink/80 hover:text-ink",
                  )}
                >
                  {t(link.key)}
                  <span
                    className={cn(
                      "absolute -bottom-1.5 left-0 h-[2px] w-full origin-left rounded-full bg-gold transition-transform duration-500",
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t("nav.openSearch")}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white/70 text-ink transition hover:border-magenta hover:text-magenta"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              onClick={openCart}
              aria-label={`${t("nav.openCart")} (${count})`}
              className="relative flex h-11 w-11 items-center justify-center rounded-full bg-ink text-ivory transition hover:bg-magenta"
            >
              <ShoppingBag size={18} />
              {count > 0 ? (
                <motion.span
                  key={count}
                  initial={{ scale: 0.3 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 18 }}
                  className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[0.65rem] font-bold text-ink"
                >
                  {count}
                </motion.span>
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t("nav.openMenu")}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white/70 text-ink lg:hidden"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>{searchOpen ? <SearchOverlay key="search" onClose={closeSearch} /> : null}</AnimatePresence>
      <AnimatePresence>{menuOpen ? <MobileMenu key="menu" onClose={closeMenu} /> : null}</AnimatePresence>
    </>
  );
}
