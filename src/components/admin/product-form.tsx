"use client";

// Create and edit product form with bilingual fields, stock override, sizes, colors,
// and drag-and-drop Cloudinary uploads with reordering.
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Reorder } from "framer-motion";
import { ArrowLeft, ImagePlus, Loader2, X } from "lucide-react";
import { useI18n } from "@/i18n";
import { useToast } from "@/components/providers";
import { StockBadge } from "@/components/product-card";
import { buttonClass } from "@/components/ui";
import {
  CATEGORIES,
  SIZE_CODES,
  STOCK_OVERRIDES,
  cn,
  getStockStatus,
  sizeLabel,
  type ProductView,
  type SizeCode,
  type StockOverride,
} from "@/lib/shared";
import { productSchema } from "@/lib/validation";

type ImageItem = { url: string; publicId: string | null };

type FormState = {
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  category: string;
  sku: string;
  price: string;
  comparePrice: string;
  stockQuantity: string;
  stockOverride: StockOverride;
  sizes: SizeCode[];
  colorsText: string;
  featured: boolean;
  active: boolean;
};

const EMPTY_FORM: FormState = {
  nameEs: "",
  nameEn: "",
  descriptionEs: "",
  descriptionEn: "",
  category: "",
  sku: "",
  price: "",
  comparePrice: "",
  stockQuantity: "0",
  stockOverride: "auto",
  sizes: [],
  colorsText: "",
  featured: false,
  active: true,
};

const inputClass =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-magenta";
const labelClass = "text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink/60";

function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <section className="space-y-5 rounded-[1.5rem] border border-ink/10 bg-white p-6 shadow-sm">
      <div>
        <h2 className="font-display text-xl text-ink">{title}</h2>
        {description ? <p className="mt-1 text-sm leading-relaxed text-ink/55">{t(description)}</p> : null}
      </div>
      {children}
    </section>
  );
}

function FieldShell({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
      {hint && !error ? <p className="text-xs text-ink/45">{hint}</p> : null}
      {error ? <p className="text-xs text-red-600">{t(error)}</p> : null}
    </div>
  );
}

export function ProductForm({ productId }: { productId?: string }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { toast } = useToast();
  const isEdit = Boolean(productId);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!productId) return;
    let active = true;
    fetch(`/api/products/${productId}`)
      .then(async (response) => {
        if (!response.ok) {
          toast(t("err.notFound"), "error");
          router.replace("/admin/products");
          return;
        }
        const data = (await response.json()) as { product: ProductView };
        if (!active) return;
        const p = data.product;
        setForm({
          nameEs: p.nameEs,
          nameEn: p.nameEn,
          descriptionEs: p.descriptionEs,
          descriptionEn: p.descriptionEn,
          category: p.category,
          sku: p.sku,
          price: (p.priceCents / 100).toFixed(2),
          comparePrice: p.compareAtCents ? (p.compareAtCents / 100).toFixed(2) : "",
          stockQuantity: String(p.stockQuantity),
          stockOverride: p.stockOverride,
          sizes: p.sizes as SizeCode[],
          colorsText: p.colors.join(", "),
          featured: p.featured,
          active: p.active,
        });
        setImages(p.images.map((image) => ({ url: image.url, publicId: image.publicId })));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // Load once per product id; translations and toasts are stable enough for this request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  const toggleSize = (code: SizeCode) =>
    update("sizes", form.sizes.includes(code) ? form.sizes.filter((item) => item !== code) : [...form.sizes, code]);

  const uploadFiles = async (files: File[]) => {
    const accepted = files.filter((file) => file.type.startsWith("image/"));
    if (accepted.length === 0) return;
    setUploading(true);
    try {
      const signResponse = await fetch("/api/upload");
      if (!signResponse.ok) {
        const data = (await signResponse.json().catch(() => ({}))) as { error?: string };
        toast(t(data.error ?? "err.uploadFailed"), "error");
        return;
      }
      const sign = (await signResponse.json()) as {
        cloudName: string;
        apiKey: string;
        timestamp: number;
        folder: string;
        signature: string;
      };

      const uploaded: ImageItem[] = [];
      for (const file of accepted) {
        const body = new FormData();
        body.append("file", file);
        body.append("api_key", sign.apiKey);
        body.append("timestamp", String(sign.timestamp));
        body.append("signature", sign.signature);
        body.append("folder", sign.folder);
        const response = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`, {
          method: "POST",
          body,
        });
        const data = (await response.json().catch(() => ({}))) as { secure_url?: string; public_id?: string };
        if (!response.ok || !data.secure_url) {
          toast(t("err.uploadFailed"), "error");
          continue;
        }
        uploaded.push({ url: data.secure_url, publicId: data.public_id ?? null });
      }

      if (uploaded.length > 0) {
        setImages((previous) => [...previous, ...uploaded].slice(0, 12));
        toast(t("toast.uploaded"));
      }
    } catch {
      toast(t("err.uploadFailed"), "error");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      nameEs: form.nameEs,
      nameEn: form.nameEn,
      descriptionEs: form.descriptionEs,
      descriptionEn: form.descriptionEn,
      category: form.category,
      sku: form.sku,
      price: Number(form.price),
      comparePrice: form.comparePrice.trim() === "" ? null : Number(form.comparePrice),
      stockQuantity: Number(form.stockQuantity),
      stockOverride: form.stockOverride,
      sizes: form.sizes,
      colors: form.colorsText
        .split(",")
        .map((color) => color.trim())
        .filter(Boolean),
      images,
      featured: form.featured,
      active: form.active,
    };

    const parsed = productSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      toast(t("checkout.fixFields"), "error");
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const response = await fetch(isEdit ? `/api/products/${productId}` : "/api/products", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
      if (!response.ok) {
        if (data.fields) setErrors(data.fields);
        toast(t(data.error ?? "err.server"), "error");
        setSaving(false);
        return;
      }
      toast(isEdit ? t("toast.saved") : t("toast.created"));
      router.push("/admin/products");
      router.refresh();
    } catch {
      toast(t("err.network"), "error");
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-ink/50">{t("admin.form.loading")}</p>;
  }

  const computedStatus = getStockStatus(Number(form.stockQuantity) || 0, form.stockOverride);
  const overrideLabels: Record<StockOverride, string> = {
    auto: t("admin.form.overrideAuto"),
    in_stock: t("admin.form.overrideIn"),
    low_stock: t("admin.form.overrideLow"),
    out_of_stock: t("admin.form.overrideOut"),
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Link href="/admin/products" className="inline-flex items-center gap-2 text-sm font-semibold text-ink/60 transition hover:text-magenta">
            <ArrowLeft size={16} aria-hidden="true" />
            {t("admin.form.back")}
          </Link>
          <h1 className="mt-3 font-display text-4xl text-ink">
            {isEdit ? t("admin.form.editTitle") : t("admin.form.newTitle")}
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/products" className={buttonClass("ghost")}>
            {t("common.cancel")}
          </Link>
          <button type="submit" disabled={saving || uploading} className={buttonClass("primary")}>
            {saving ? t("admin.form.saving") : t("admin.form.save")}
          </button>
        </div>
      </div>

      <div className="mb-1 rounded-2xl border border-magenta/15 bg-magenta/5 px-5 py-4 text-sm leading-relaxed text-ink/70">
        {t("admin.form.startHint")}
      </div>

      <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <Card title={t("admin.form.sectionInfo")} description="admin.form.sectionInfoHint">
            <div className="grid gap-5 md:grid-cols-2">
              <FieldShell id="p-nameEs" label={t("admin.form.nameEs")} hint={t("admin.form.nameEsHint")} error={errors.nameEs}>
                <input id="p-nameEs" className={cn(inputClass, errors.nameEs && "border-red-400")} value={form.nameEs} onChange={(e) => update("nameEs", e.target.value)} />
              </FieldShell>
              <FieldShell id="p-nameEn" label={t("admin.form.nameEn")} hint={t("admin.form.nameEnHint")} error={errors.nameEn}>
                <input id="p-nameEn" className={cn(inputClass, errors.nameEn && "border-red-400")} value={form.nameEn} onChange={(e) => update("nameEn", e.target.value)} />
              </FieldShell>
              <FieldShell id="p-descEs" label={t("admin.form.descEs")} error={errors.descriptionEs}>
                <textarea id="p-descEs" rows={5} className={inputClass} value={form.descriptionEs} onChange={(e) => update("descriptionEs", e.target.value)} />
              </FieldShell>
              <FieldShell id="p-descEn" label={t("admin.form.descEn")} error={errors.descriptionEn}>
                <textarea id="p-descEn" rows={5} className={inputClass} value={form.descriptionEn} onChange={(e) => update("descriptionEn", e.target.value)} />
              </FieldShell>
              <FieldShell id="p-category" label={t("admin.form.category")} error={errors.category}>
                <select id="p-category" className={inputClass} value={form.category} onChange={(e) => update("category", e.target.value)}>
                  <option value="">{t("admin.form.selectCategory")}</option>
                  {CATEGORIES.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {locale === "en" ? item.en : item.es}
                    </option>
                  ))}
                </select>
              </FieldShell>
              <FieldShell id="p-sku" label={t("admin.form.sku")} hint={t("admin.form.skuHint")} error={errors.sku}>
                <input id="p-sku" className={cn(inputClass, errors.sku && "border-red-400")} value={form.sku} onChange={(e) => update("sku", e.target.value)} />
              </FieldShell>
            </div>
          </Card>

          <Card title={t("admin.form.sectionPricing")} description="admin.form.sectionPricingHint">
            <div className="grid gap-5 md:grid-cols-3">
              <FieldShell id="p-price" label={t("admin.form.price")} hint={t("admin.form.priceHint")} error={errors.price}>
                <input id="p-price" inputMode="decimal" className={cn(inputClass, errors.price && "border-red-400")} value={form.price} onChange={(e) => update("price", e.target.value)} />
              </FieldShell>
              <FieldShell id="p-compare" label={t("admin.form.comparePrice")} error={errors.comparePrice} hint={t("admin.form.comparePriceHint")}>
                <input id="p-compare" inputMode="decimal" className={cn(inputClass, errors.comparePrice && "border-red-400")} value={form.comparePrice} onChange={(e) => update("comparePrice", e.target.value)} />
              </FieldShell>
              <FieldShell id="p-stock" label={t("admin.form.stockQty")} hint={t("admin.form.stockQtyHint")} error={errors.stockQuantity}>
                <input id="p-stock" inputMode="numeric" className={cn(inputClass, errors.stockQuantity && "border-red-400")} value={form.stockQuantity} onChange={(e) => update("stockQuantity", e.target.value)} />
              </FieldShell>
            </div>
          </Card>

          <Card title={t("admin.form.sectionVariants")} description="admin.form.sectionVariantsHint">
            <div className="space-y-2">
              <p className={labelClass}>{t("admin.form.sizes")}</p>
              <div className="flex flex-wrap gap-2">
                {SIZE_CODES.map((code) => {
                  const selected = form.sizes.includes(code);
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => toggleSize(code)}
                      aria-pressed={selected}
                      className={cn(
                        "rounded-full border px-4 py-2 text-sm font-semibold transition",
                        selected ? "border-magenta bg-magenta text-white" : "border-ink/15 bg-white text-ink hover:border-magenta",
                      )}
                    >
                      {sizeLabel(code, locale)}
                    </button>
                  );
                })}
              </div>
            </div>
            <FieldShell id="p-colors" label={t("admin.form.colors")} hint={t("admin.form.colorsHint")} error={errors.colors}>
              <input id="p-colors" className={inputClass} value={form.colorsText} onChange={(e) => update("colorsText", e.target.value)} />
            </FieldShell>
          </Card>
        </div>

        <div className="space-y-8">
          <Card title={t("admin.form.sectionStatus")} description="admin.form.sectionStatusHint">
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-ivory p-4">
              <span className={labelClass}>{t("admin.form.computedStatus")}</span>
              <StockBadge status={computedStatus} />
            </div>
            <FieldShell id="p-override" label={t("admin.form.stockOverride")} hint={t("admin.form.stockHint")} error={errors.stockOverride}>
              <select id="p-override" className={inputClass} value={form.stockOverride} onChange={(e) => update("stockOverride", e.target.value as StockOverride)}>
                {STOCK_OVERRIDES.map((option) => (
                  <option key={option} value={option}>
                    {overrideLabels[option]}
                  </option>
                ))}
              </select>
            </FieldShell>
          </Card>

          <Card title={t("admin.form.images")} description="admin.form.imagesHint">
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInput.current?.click()}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") fileInput.current?.click();
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                void uploadFiles(Array.from(event.dataTransfer.files));
              }}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-5 py-8 text-center transition",
                dragging ? "border-magenta bg-magenta/5" : "border-ink/20 bg-ivory/60 hover:border-gold",
              )}
            >
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(event) => {
                  void uploadFiles(Array.from(event.target.files ?? []));
                  event.target.value = "";
                }}
              />
              {uploading ? (
                <Loader2 className="animate-spin text-magenta" size={28} aria-hidden="true" />
              ) : (
                <ImagePlus className="text-magenta" size={28} aria-hidden="true" />
              )}
              <p className="text-sm font-semibold text-ink">{uploading ? t("admin.form.uploading") : dragging ? t("admin.form.dropHere") : t("admin.form.dragOrClick")}</p>
              <p className="text-xs text-ink/50">{t("admin.form.uploadNote")}</p>
            </div>

            {images.length === 0 ? (
              <p className="text-sm text-ink/50">{t("admin.form.noImages")}</p>
            ) : (
              <>
                <Reorder.Group axis="y" values={images} onReorder={setImages} className="grid grid-cols-2 gap-3">
                  {images.map((image, index) => (
                    <Reorder.Item key={image.url} value={image} className="relative cursor-grab overflow-hidden rounded-2xl bg-ivory active:cursor-grabbing">
                      <div className="relative aspect-[4/5] w-full">
                        <Image src={image.url} alt="" fill sizes="180px" className="pointer-events-none object-cover" />
                      </div>
                      {index === 0 ? (
                        <span className="absolute left-2 top-2 rounded-full bg-gold px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-wider text-ink">
                          {t("admin.form.makeMain")}
                        </span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setImages((previous) => previous.filter((item) => item.url !== image.url))}
                        aria-label={t("admin.form.remove")}
                        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-ink/80 text-ivory transition hover:bg-red-600"
                      >
                        <X size={14} />
                      </button>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
                <p className="text-xs text-ink/50">{t("admin.form.reorderHint")}</p>
              </>
            )}
            {errors.images ? <p className="text-xs text-red-600">{t(errors.images)}</p> : null}
          </Card>

          <Card title={t("admin.form.sectionVisibility")} description="admin.form.sectionVisibilityHint">
            <label className="flex items-center justify-between gap-4 rounded-2xl bg-ivory p-4 text-sm font-medium text-ink">
              {t("admin.form.featured")}
              <input type="checkbox" checked={form.featured} onChange={(e) => update("featured", e.target.checked)} className="h-5 w-5 accent-magenta" />
            </label>
            <label className="flex items-center justify-between gap-4 rounded-2xl bg-ivory p-4 text-sm font-medium text-ink">
              {t("admin.form.active")}
              <input type="checkbox" checked={form.active} onChange={(e) => update("active", e.target.checked)} className="h-5 w-5 accent-magenta" />
            </label>
          </Card>
        </div>
      </div>
    </form>
  );
}
