"use client";

// Shop view: heading, filter panel (search, category, price, availability, sort), and product grid.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useI18n } from "@/i18n";
import { ProductCard } from "@/components/product-card";
import { Reveal, buttonClass } from "@/components/ui";
import { CATEGORIES, cn, type ProductView } from "@/lib/shared";
import type { ProductQuery } from "@/lib/data";

const inputClass =
  "w-full rounded-full border border-ink/15 bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink/40 focus:border-magenta";
const labelClass = "text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-ink/60";

export function ShopView({ products, query }: { products: ProductView[]; query: ProductQuery }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const signature = JSON.stringify(query);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    const text = String(data.get("q") ?? "").trim();
    const category = String(data.get("category") ?? "");
    const min = String(data.get("min") ?? "").trim();
    const max = String(data.get("max") ?? "").trim();
    const availability = String(data.get("availability") ?? "all");
    const sort = String(data.get("sort") ?? "newest");
    if (text) params.set("q", text);
    if (category) params.set("category", category);
    if (min) params.set("min", min);
    if (max) params.set("max", max);
    if (availability !== "all") params.set("availability", availability);
    if (sort !== "newest") params.set("sort", sort);
    const qs = params.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
    setOpen(false);
  };

  const panel = (
    <form key={signature} onSubmit={onSubmit} className="space-y-6">
      <label className="block space-y-2">
        <span className={labelClass}>{t("shop.search")}</span>
        <input
          name="q"
          type="search"
          defaultValue={query.q ?? ""}
          placeholder={t("shop.searchPlaceholder")}
          className={inputClass}
        />
      </label>

      <label className="block space-y-2">
        <span className={labelClass}>{t("shop.category")}</span>
        <select
          name="category"
          defaultValue={query.category ?? ""}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          className={inputClass}
        >
          <option value="">{t("shop.allCategories")}</option>
          {CATEGORIES.map((category) => (
            <option key={category.slug} value={category.slug}>
              {locale === "en" ? category.en : category.es}
            </option>
          ))}
        </select>
      </label>

      <fieldset className="space-y-2">
        <legend className={labelClass}>{t("shop.price")}</legend>
        <div className="grid grid-cols-2 gap-3">
          <input
            name="min"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            placeholder={t("shop.minPrice")}
            defaultValue={query.min ?? ""}
            className={inputClass}
          />
          <input
            name="max"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            placeholder={t("shop.maxPrice")}
            defaultValue={query.max ?? ""}
            className={inputClass}
          />
        </div>
      </fieldset>

      <label className="block space-y-2">
        <span className={labelClass}>{t("shop.availability")}</span>
        <select
          name="availability"
          defaultValue={query.availability ?? "all"}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          className={inputClass}
        >
          <option value="all">{t("shop.availAll")}</option>
          <option value="available">{t("shop.availAvailable")}</option>
          <option value="in_stock">{t("shop.availIn")}</option>
          <option value="low_stock">{t("shop.availLow")}</option>
          <option value="out_of_stock">{t("shop.availOut")}</option>
        </select>
      </label>

      <label className="block space-y-2">
        <span className={labelClass}>{t("shop.sort")}</span>
        <select
          name="sort"
          defaultValue={query.sort ?? "newest"}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          className={inputClass}
        >
          <option value="newest">{t("shop.sortNewest")}</option>
          <option value="price_asc">{t("shop.sortPriceAsc")}</option>
          <option value="price_desc">{t("shop.sortPriceDesc")}</option>
          <option value="name_asc">{t("shop.sortNameAsc")}</option>
        </select>
      </label>

      <div className="flex flex-col gap-3 pt-2">
        <button type="submit" className={buttonClass("primary")}>
          {t("shop.apply")}
        </button>
        <button type="button" onClick={() => router.push("/shop")} className={buttonClass("ghost")}>
          {t("shop.clear")}
        </button>
      </div>
    </form>
  );

  return (
    <div>
      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-magenta">{t("shop.eyebrow")}</p>
        <h1 className="mt-3 font-display text-5xl leading-none text-ink md:text-6xl">{t("shop.title")}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/70 md:text-lg">{t("shop.subtitle")}</p>
      </Reveal>

      <div className="mt-12 grid gap-10 lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr]">
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            className={buttonClass("ghost")}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            {open ? t("shop.hideFilters") : t("shop.filters")}
          </button>
          {open ? <div className="mt-4 rounded-[1.75rem] bg-white p-6 shadow-lg">{panel}</div> : null}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-[1.75rem] border border-ink/10 bg-white/80 p-7 shadow-sm">{panel}</div>
        </aside>

        <div className="min-w-0">
          <p className="mb-6 text-sm font-medium text-ink/60">{t("shop.results", { count: products.length })}</p>
          {query.q ? (
            <p className={cn("mb-6 text-sm text-turquoise")}>{t("shop.searchingFor", { query: query.q })}</p>
          ) : null}

          {products.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-ink/20 bg-white/60 p-12 text-center">
              <p className="font-display text-2xl text-ink">{t("shop.empty")}</p>
              <div className="mt-6">
                <Link href="/shop" className={buttonClass("primary")}>
                  {t("shop.emptyCta")}
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 xl:grid-cols-3 2xl:grid-cols-4">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
