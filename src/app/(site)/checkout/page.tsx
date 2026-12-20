"use client";

// Checkout: validated customer form. Submitting saves the order, then opens WhatsApp with the summary.
import Image from "next/image";
import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, MessageCircle, ShieldCheck } from "lucide-react";
import { useI18n } from "@/i18n";
import { useCart } from "@/store/cart";
import { useToast } from "@/components/providers";
import { buttonClass } from "@/components/ui";
import { cn, sizeLabel } from "@/lib/shared";
import { customerSchema, issuesToFields } from "@/lib/validation";

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  notes: string;
};

const EMPTY_FORM: FormState = {
  fullName: "",
  email: "",
  phone: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  zip: "",
  country: "USA",
  notes: "",
};

const inputBase =
  "w-full rounded-2xl border bg-white px-4 py-3.5 text-base text-ink outline-none transition placeholder:text-ink/35 focus:border-magenta";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink/60">
        {label}
      </label>
      {children}
      {error ? <p className="text-sm text-red-600">{t(error)}</p> : null}
    </div>
  );
}

export default function CheckoutPage() {
  const { t, locale, money } = useI18n();
  const { items, subtotalCents, hydrated, clearCart } = useCart();
  const { toast } = useToast();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const field = (key: keyof FormState) => ({
    id: `checkout-${key}`,
    name: key,
    value: form[key],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((previous) => ({ ...previous, [key]: event.target.value })),
    "aria-invalid": errors[key] ? true : undefined,
    className: cn(inputBase, errors[key] ? "border-red-400" : "border-ink/15"),
  });

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (items.length === 0 || submitting) return;

    const parsed = customerSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(issuesToFields(parsed.error.issues));
      toast(t("checkout.fixFields"), "error");
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: parsed.data,
          items: items.map((item) => ({
            productId: item.productId,
            size: item.size,
            color: item.color,
            quantity: item.quantity,
          })),
          locale,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        whatsappUrl?: string;
        error?: string;
        fields?: Record<string, string>;
      };

      if (!response.ok || !data.whatsappUrl) {
        if (data.fields) setErrors(data.fields);
        toast(t(data.error ?? "err.server"), "error");
        setSubmitting(false);
        return;
      }

      toast(t("toast.orderSaved"));
      clearCart();
      window.location.href = data.whatsappUrl;
    } catch {
      toast(t("err.network"), "error");
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return <div className="mx-auto max-w-7xl px-5 py-32 text-center text-sm text-ink/50">{t("common.loading")}</div>;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-5 py-28 text-center">
        <h1 className="font-display text-4xl text-ink">{t("checkout.emptyTitle")}</h1>
        <p className="text-ink/60">{t("checkout.emptyText")}</p>
        <Link href="/shop" className={buttonClass("primary", "lg")}>
          {t("cart.continueShopping")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 md:px-8 md:pt-16">
      <Link href="/cart" className="inline-flex items-center gap-2 text-sm font-semibold text-ink/60 transition hover:text-magenta">
        <ArrowLeft size={16} aria-hidden="true" />
        {t("checkout.backToCart")}
      </Link>
      <h1 className="mt-6 font-display text-5xl leading-none text-ink">{t("checkout.title")}</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/70">{t("checkout.subtitle")}</p>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
        <form onSubmit={onSubmit} noValidate className="space-y-10">
          <section className="space-y-6 rounded-[2rem] bg-white p-6 shadow-sm md:p-8">
            <h2 className="font-display text-2xl text-ink">{t("checkout.contact")}</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <Field id="checkout-fullName" label={t("checkout.fullName")} error={errors.fullName}>
                  <input {...field("fullName")} autoComplete="name" />
                </Field>
              </div>
              <Field id="checkout-email" label={t("checkout.email")} error={errors.email}>
                <input {...field("email")} type="email" autoComplete="email" inputMode="email" />
              </Field>
              <Field id="checkout-phone" label={t("checkout.phone")} error={errors.phone}>
                <input {...field("phone")} type="tel" autoComplete="tel" inputMode="tel" />
              </Field>
            </div>
          </section>

          <section className="space-y-6 rounded-[2rem] bg-white p-6 shadow-sm md:p-8">
            <h2 className="font-display text-2xl text-ink">{t("checkout.shipping")}</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <Field id="checkout-address1" label={t("checkout.address1")} error={errors.address1}>
                  <input {...field("address1")} autoComplete="address-line1" />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field id="checkout-address2" label={`${t("checkout.address2")} · ${t("common.optional")}`} error={errors.address2}>
                  <input {...field("address2")} autoComplete="address-line2" />
                </Field>
              </div>
              <Field id="checkout-city" label={t("checkout.city")} error={errors.city}>
                <input {...field("city")} autoComplete="address-level2" />
              </Field>
              <Field id="checkout-state" label={t("checkout.state")} error={errors.state}>
                <input {...field("state")} autoComplete="address-level1" />
              </Field>
              <Field id="checkout-zip" label={t("checkout.zip")} error={errors.zip}>
                <input {...field("zip")} autoComplete="postal-code" inputMode="numeric" />
              </Field>
              <Field id="checkout-country" label={t("checkout.country")} error={errors.country}>
                <input {...field("country")} autoComplete="country-name" />
              </Field>
            </div>
          </section>

          <section className="space-y-6 rounded-[2rem] bg-white p-6 shadow-sm md:p-8">
            <h2 className="font-display text-2xl text-ink">
              {t("checkout.notes")} <span className="text-base text-ink/40">· {t("common.optional")}</span>
            </h2>
            <Field id="checkout-notes" label={t("checkout.notes")} error={errors.notes}>
              <textarea
                {...field("notes")}
                rows={4}
                placeholder={t("checkout.notesPlaceholder")}
                className={cn(inputBase, "resize-y border-ink/15")}
              />
            </Field>
          </section>

          <div className="space-y-4">
            <button type="submit" disabled={submitting} className={cn(buttonClass("primary", "lg"), "w-full")}>
              <MessageCircle size={20} aria-hidden="true" />
              {submitting ? t("checkout.submitting") : t("checkout.submit")}
            </button>
            <p className="text-center text-sm leading-relaxed text-ink/60">{t("checkout.whatsappNote")}</p>
            <p className="flex items-center justify-center gap-2 text-xs text-ink/50">
              <ShieldCheck size={14} aria-hidden="true" />
              {t("checkout.privacy")}
            </p>
          </div>
        </form>

        <aside className="h-fit rounded-[2rem] border border-ink/10 bg-white p-7 shadow-sm lg:sticky lg:top-28">
          <h2 className="font-display text-2xl text-ink">{t("checkout.summary")}</h2>
          <ul className="mt-6 space-y-4">
            {items.map((item) => {
              const name = locale === "en" ? item.nameEn : item.nameEs;
              return (
                <li key={item.key} className="flex gap-4">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-ivory">
                    {item.image ? (
                      <Image src={item.image} alt={name} fill sizes="64px" className="object-cover" />
                    ) : null}
                  </div>
                  <div className="flex-1 text-sm">
                    <p className="font-semibold leading-snug text-ink">{name}</p>
                    <p className="mt-1 text-xs text-ink/55">
                      {item.size ? `${t("cart.sizeLabel")} ${sizeLabel(item.size, locale)}` : null}
                      {item.size && item.color ? " · " : null}
                      {item.color ? item.color : null}
                      {" · "}x{item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-ink">{money(item.priceCents * item.quantity)}</p>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 space-y-3 border-t border-ink/10 pt-6">
            <div className="flex items-center justify-between text-sm text-ink/70">
              <span>{t("cart.subtotal")}</span>
              <span className="font-semibold text-ink">{money(subtotalCents)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-ink/10 pt-4">
              <span className="font-semibold text-ink">{t("cart.total")}</span>
              <span className="font-display text-3xl text-ink">{money(subtotalCents)}</span>
            </div>
            <p className="pt-2 text-xs leading-relaxed text-ink/55">{t("cart.shippingNote")}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
