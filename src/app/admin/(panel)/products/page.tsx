"use client";

// Product manager: search, filter, edit, duplicate, and delete products.
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n";
import { useToast } from "@/components/providers";
import { StockBadge } from "@/components/product-card";
import { buttonClass } from "@/components/ui";
import { CATEGORIES, cn, localizedName, normalizeText, type ProductView, type StockStatus } from "@/lib/shared";

const selectClass =
  "rounded-full border border-ink/15 bg-white px-4 py-2.5 text-sm text-ink outline-none transition focus:border-magenta";

export default function ProductsPage() {
  const { t, locale, money } = useI18n();
  const { toast } = useToast();
  const [products, setProducts] = useState<ProductView[] | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<"all" | StockStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/products?admin=1")
      .then((response) => response.json())
      .then((data: { products?: ProductView[] }) => {
        if (active) setProducts(data.products ?? []);
      })
      .catch(() => {
        if (active) setProducts([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!products) return [];
    const needle = normalizeText(search);
    return products.filter((product) => {
      if (category && product.category !== category) return false;
      if (status !== "all" && product.stockStatus !== status) return false;
      if (needle) {
        const haystack = normalizeText(`${product.nameEs} ${product.nameEn} ${product.sku}`);
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [products, search, category, status]);

  const duplicate = async (product: ProductView) => {
    setBusyId(product.id);
    try {
      const response = await fetch(`/api/products/${product.id}`, { method: "POST" });
      const data = (await response.json()) as { product?: ProductView; error?: string };
      if (!response.ok || !data.product) throw new Error(data.error ?? "err.server");
      setProducts((previous) => (previous ? [data.product as ProductView, ...previous] : previous));
      toast(t("toast.duplicated"));
    } catch {
      toast(t("toast.error"), "error");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (product: ProductView) => {
    if (!window.confirm(t("admin.products.confirmDelete"))) return;
    setBusyId(product.id);
    try {
      const response = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("delete_failed");
      setProducts((previous) => (previous ? previous.filter((item) => item.id !== product.id) : previous));
      toast(t("toast.deleted"));
    } catch {
      toast(t("toast.error"), "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-4xl text-ink">{t("admin.products.title")}</h1>
          <p className="mt-2 text-sm text-ink/60">{t("admin.products.subtitle")}</p>
        </div>
        <Link href="/admin/products/new" className={buttonClass("primary")}>
          <Plus size={16} aria-hidden="true" />
          {t("admin.products.new")}
        </Link>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("admin.products.search")}
          className="w-full rounded-full border border-ink/15 bg-white px-5 py-2.5 text-sm text-ink outline-none transition focus:border-magenta md:max-w-sm"
        />
        <select value={category} onChange={(event) => setCategory(event.target.value)} className={selectClass}>
          <option value="">{t("admin.products.allCategories")}</option>
          {CATEGORIES.map((item) => (
            <option key={item.slug} value={item.slug}>
              {locale === "en" ? item.en : item.es}
            </option>
          ))}
        </select>
        <select value={status} onChange={(event) => setStatus(event.target.value as "all" | StockStatus)} className={selectClass}>
          <option value="all">{t("admin.products.allStatus")}</option>
          <option value="in_stock">{t("stock.inStock")}</option>
          <option value="low_stock">{t("stock.lowStock")}</option>
          <option value="out_of_stock">{t("stock.outOfStock")}</option>
        </select>
      </div>

      {products === null ? (
        <p className="text-sm text-ink/50">{t("admin.products.loading")}</p>
      ) : (
        <>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink/50">
            {t("admin.products.showing", { count: filtered.length })}
          </p>
          <div className="overflow-x-auto rounded-[1.5rem] border border-ink/10 bg-white shadow-sm">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-ink/10 bg-ivory/60 text-[0.68rem] font-semibold uppercase tracking-[0.15em] text-ink/55">
                <tr>
                  <th className="px-5 py-4">{t("admin.products.name")}</th>
                  <th className="px-5 py-4">{t("admin.products.price")}</th>
                  <th className="px-5 py-4">{t("admin.products.stock")}</th>
                  <th className="px-5 py-4">{t("admin.products.featured")}</th>
                  <th className="px-5 py-4">{t("admin.products.active")}</th>
                  <th className="px-5 py-4 text-right">{t("admin.products.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {filtered.map((product) => {
                  const name = localizedName(product, locale);
                  const image = product.images[0]?.url;
                  const busy = busyId === product.id;
                  return (
                    <tr key={product.id} className={cn("transition hover:bg-ivory/50", busy && "opacity-50")}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-4">
                          <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-ivory">
                            {image ? <Image src={image} alt="" fill sizes="48px" className="object-cover" /> : null}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-ink">{name}</p>
                            <p className="text-xs uppercase tracking-[0.12em] text-ink/45">{product.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-ink">{money(product.priceCents)}</p>
                        {product.compareAtCents ? (
                          <p className="text-xs text-ink/45 line-through">{money(product.compareAtCents)}</p>
                        ) : null}
                      </td>
                      <td className="px-5 py-4">
                        <div className="space-y-2">
                          <p className="font-semibold text-ink">{product.stockQuantity}</p>
                          <StockBadge status={product.stockStatus} />
                        </div>
                      </td>
                      <td className="px-5 py-4 text-ink/70">{product.featured ? t("common.yes") : t("common.no")}</td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold",
                            product.active ? "bg-emerald-50 text-emerald-700" : "bg-ink/5 text-ink/55",
                          )}
                        >
                          {product.active ? t("admin.products.active") : t("admin.products.inactive")}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/products/${product.id}`}
                            aria-label={t("admin.products.edit")}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink/70 transition hover:border-magenta hover:text-magenta"
                          >
                            <Pencil size={15} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => duplicate(product)}
                            disabled={busy}
                            aria-label={t("admin.products.duplicate")}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink/70 transition hover:border-turquoise hover:text-turquoise disabled:opacity-40"
                          >
                            <Copy size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => remove(product)}
                            disabled={busy}
                            aria-label={t("admin.products.delete")}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink/70 transition hover:border-red-400 hover:text-red-600 disabled:opacity-40"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-ink/50">
                      {t("admin.products.empty")}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
