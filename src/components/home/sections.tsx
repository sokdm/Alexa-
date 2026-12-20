"use client";

// Homepage sections: categories, featured carousel, best sellers, story, why us,
// collection highlights, testimonials, Facebook, and newsletter.
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Feather, Gem, Hand, Star, Truck } from "lucide-react";
import { useI18n } from "@/i18n";
import { useToast } from "@/components/providers";
import { ProductCard } from "@/components/product-card";
import { Reveal, SectionHeading, buttonClass } from "@/components/ui";
import { CATEGORIES, MEDIA, SITE, cn, type ProductView } from "@/lib/shared";
import { newsletterSchema } from "@/lib/validation";

const CARD_TONES = [
  "bg-white",
  "bg-linear-to-br from-magenta/10 via-white to-white",
  "bg-linear-to-br from-turquoise/10 via-white to-white",
  "bg-linear-to-br from-gold/15 via-white to-white",
  "bg-linear-to-br from-violet/10 via-white to-white",
  "bg-white",
  "bg-linear-to-br from-orange/10 via-white to-white",
  "bg-linear-to-br from-turquoise/10 via-white to-white",
  "bg-linear-to-br from-magenta/10 via-white to-white",
];

export function CategoriesGrid() {
  const { t, locale } = useI18n();
  return (
    <section id="categories" className="mx-auto max-w-7xl scroll-mt-28 px-5 py-24 md:px-8">
      <SectionHeading
        eyebrow={t("home.categoriesEyebrow")}
        title={t("home.categoriesTitle")}
        text={t("home.categoriesText")}
      />
      <div className="mt-14 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6">
        {CATEGORIES.map((category, index) => (
          <Reveal key={category.slug} delay={(index % 3) * 0.08}>
            <Link
              href={`/shop?category=${category.slug}`}
              className={cn(
                "group relative flex min-h-[10.5rem] flex-col justify-between overflow-hidden rounded-[1.5rem] border border-ink/10 p-5 transition duration-500 hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_30px_60px_-30px_rgba(124,42,237,0.45)] md:min-h-[14rem] md:p-7",
                CARD_TONES[index % CARD_TONES.length],
              )}
            >
              <span className="font-display text-4xl text-ink/25 transition group-hover:text-magenta/70 md:text-5xl">
                {category.num}
              </span>
              <div>
                <h3 className="font-display text-xl leading-tight text-ink md:text-2xl">
                  {locale === "en" ? category.en : category.es}
                </h3>
                <span className="mt-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-magenta opacity-0 transition duration-500 group-hover:opacity-100">
                  {t("common.viewAll")}
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function FeaturedCarousel({ products }: { products: ProductView[] }) {
  const { t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  const scrollTrack = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.min(track.clientWidth * 0.8, 520), behavior: "smooth" });
  };

  return (
    <section className="relative overflow-hidden bg-white/60 py-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 md:flex-row md:items-end md:justify-between md:px-8">
        <SectionHeading
          align="left"
          eyebrow={t("home.featuredEyebrow")}
          title={t("home.featuredTitle")}
          text={t("home.featuredText")}
        />
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => scrollTrack(-1)}
            aria-label={t("product.previous")}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/15 bg-white text-ink transition hover:border-magenta hover:text-magenta"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack(1)}
            aria-label={t("product.next")}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/15 bg-white text-ink transition hover:border-magenta hover:text-magenta"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
      <div
        ref={trackRef}
        className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-6 md:px-[max(2rem,calc((100vw-80rem)/2+2rem))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product, index) => (
          <div key={product.id} className="w-[72%] shrink-0 snap-start sm:w-[44%] lg:w-[300px]">
            <ProductCard product={product} index={index} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function BestSellers({ products }: { products: ProductView[] }) {
  const { t } = useI18n();
  if (products.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <SectionHeading eyebrow={t("home.bestEyebrow")} title={t("home.bestTitle")} text={t("home.bestText")} />
      <div className="mt-14 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
      <div className="mt-14 flex justify-center">
        <Link href="/shop" className={buttonClass("ghost", "lg")}>
          {t("common.viewAll")}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function StorySection() {
  const { t } = useI18n();
  return (
    <section id="story" className="scroll-mt-28 bg-ink py-28 text-ivory">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 md:px-8 lg:grid-cols-2">
        <Reveal className="relative">
          <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-[2.5rem] border border-gold/40">
            <Image src={MEDIA.weaver} alt={t("home.storyTitle")} fill sizes="(max-width: 1024px) 90vw, 40vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-10 right-0 hidden h-48 w-40 overflow-hidden rounded-3xl border-4 border-ink shadow-2xl md:block lg:-right-6">
            <Image src={MEDIA.loom} alt="" fill sizes="160px" className="object-cover" />
          </div>
        </Reveal>
        <div>
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("home.storyEyebrow")}</p>
            <h2 className="mt-4 font-display text-4xl leading-tight md:text-5xl">{t("home.storyTitle")}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 text-base leading-relaxed text-ivory/75">{t("home.storyText1")}</p>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mt-4 text-base leading-relaxed text-ivory/75">{t("home.storyText2")}</p>
          </Reveal>
          <Reveal delay={0.2}>
            <blockquote className="mt-8 border-l-2 border-gold pl-6 font-display text-2xl italic text-gold">
              “{t("home.storyQuote")}”
            </blockquote>
          </Reveal>
          <Reveal delay={0.25}>
            <p className="mt-6 text-sm leading-relaxed text-ivory/60">{t("home.storyText3")}</p>
          </Reveal>
          <Reveal delay={0.3}>
            <Link href="/shop" className={cn(buttonClass("light", "lg"), "mt-10")}>
              {t("home.storyCta")}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function WhyUs() {
  const { t } = useI18n();
  const reasons = [
    { icon: Feather, key: "Authentic" },
    { icon: Hand, key: "Handmade" },
    { icon: Gem, key: "Premium" },
    { icon: Truck, key: "Shipping" },
  ] as const;
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <SectionHeading eyebrow={t("home.whyEyebrow")} title={t("home.whyTitle")} text={t("home.whyText")} />
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map((reason, index) => {
          const Icon = reason.icon;
          return (
            <Reveal key={reason.key} delay={index * 0.08}>
              <div className="group h-full rounded-[1.75rem] border border-ink/10 bg-white p-7 transition duration-500 hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_30px_60px_-34px_rgba(200,16,77,0.5)]">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-gold/25 to-magenta/10 text-magenta transition group-hover:scale-110">
                  <Icon size={26} aria-hidden="true" />
                </div>
                <h3 className="mt-6 font-display text-2xl text-ink">{t(`home.why${reason.key}Title`)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/65">{t(`home.why${reason.key}Text`)}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

type HighlightVariant = "gold" | "perfume" | "bracelets";

export function CollectionHighlight({
  variant,
  image,
  products,
  href,
  reverse = false,
}: {
  variant: HighlightVariant;
  image: string;
  products: ProductView[];
  href: string;
  reverse?: boolean;
}) {
  const { t } = useI18n();
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:px-8 lg:grid-cols-2 lg:gap-20">
      <Reveal className={cn(reverse && "lg:order-2")}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2.25rem] shadow-[0_40px_80px_-40px_rgba(28,15,22,0.5)]">
          <Image
            src={image}
            alt={t(`home.${variant}Title`)}
            fill
            sizes="(max-width: 1024px) 90vw, 45vw"
            className="object-cover transition duration-[1500ms] hover:scale-105"
          />
        </div>
      </Reveal>
      <div className={cn(reverse && "lg:order-1")}>
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-turquoise">{t(`home.${variant}Eyebrow`)}</p>
          <h2 className="mt-4 font-display text-4xl leading-tight text-ink md:text-5xl">{t(`home.${variant}Title`)}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-5 text-base leading-relaxed text-ink/70 md:text-lg">{t(`home.${variant}Text`)}</p>
        </Reveal>
        {products.length > 0 ? (
          <Reveal delay={0.2}>
            <div className="mt-8 grid grid-cols-2 gap-4">
              {products.slice(0, 2).map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </Reveal>
        ) : null}
        <Reveal delay={0.3}>
          <Link href={href} className={cn(buttonClass("primary", "lg"), "mt-8")}>
            {t(`home.${variant}Cta`)}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function Testimonials() {
  const { t } = useI18n();
  const items = [
    { quote: "t1Quote", name: "t1Name", place: "t1Place" },
    { quote: "t2Quote", name: "t2Name", place: "t2Place" },
    { quote: "t3Quote", name: "t3Name", place: "t3Place" },
  ] as const;
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <SectionHeading eyebrow={t("home.testimonialsEyebrow")} title={t("home.testimonialsTitle")} />
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {items.map((item, index) => (
          <Reveal key={item.name} delay={index * 0.1}>
            <figure className="flex h-full flex-col rounded-[1.75rem] bg-white p-8 shadow-[0_20px_50px_-35px_rgba(28,15,22,0.4)]">
              <div className="flex gap-1 text-gold" aria-label="5/5">
                {Array.from({ length: 5 }).map((_, star) => (
                  <Star key={star} size={16} fill="currentColor" aria-hidden="true" />
                ))}
              </div>
              <blockquote className="mt-5 flex-1 font-display text-xl leading-relaxed text-ink">
                “{t(`home.${item.quote}`)}”
              </blockquote>
              <figcaption className="mt-6 border-t border-ink/10 pt-5">
                <p className="font-semibold text-ink">{t(`home.${item.name}`)}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-ink/50">{t(`home.${item.place}`)}</p>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function FacebookSection() {
  const { t } = useI18n();
  return (
    <section className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-16">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2.5rem] bg-linear-to-br from-magenta via-[#9B1267] to-violet p-8 text-white md:p-16">
          <div className="textile-stripes pointer-events-none absolute inset-0 opacity-20" />
          <div className="relative grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("home.facebookEyebrow")}</p>
              <h2 className="mt-4 font-display text-4xl leading-tight md:text-5xl">{t("home.facebookTitle")}</h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80">{t("home.facebookText")}</p>
              <div className="mt-8">
                <a
                  href={SITE.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass("light", "lg")}
                >
                  {t("home.facebookCta")}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-3xl bg-white/10 p-6 text-center backdrop-blur">
                <p className="font-display text-5xl text-gold">{t("hero.statFollowers")}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.2em] text-white/70">{t("hero.statFollowersLabel")}</p>
              </div>
              <div className="rounded-3xl bg-white/10 p-6 text-center backdrop-blur">
                <p className="font-display text-5xl text-gold">{t("hero.statShipping")}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.2em] text-white/70">{t("hero.statShippingLabel")}</p>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function NewsletterSection() {
  const { t, locale } = useI18n();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = newsletterSchema.safeParse({ email, locale });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "err.invalid");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) throw new Error("request_failed");
      setDone(true);
      setEmail("");
      toast(t("toast.subscribed"));
    } catch {
      setError("err.network");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-5 py-24 text-center md:px-8">
      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-magenta">{t("home.newsletterEyebrow")}</p>
        <h2 className="mt-4 font-display text-4xl leading-tight text-ink md:text-5xl">{t("home.newsletterTitle")}</h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink/70">{t("home.newsletterText")}</p>
      </Reveal>
      <Reveal delay={0.15}>
        {done ? (
          <p className="mt-10 font-display text-2xl text-turquoise">{t("home.newsletterSuccess")}</p>
        ) : (
          <form onSubmit={submit} noValidate className="mx-auto mt-10 flex max-w-xl flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="newsletter-email">
              {t("home.newsletterPlaceholder")}
            </label>
            <input
              id="newsletter-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t("home.newsletterPlaceholder")}
              aria-invalid={error ? true : undefined}
              className={cn(
                "flex-1 rounded-full border bg-white px-6 py-4 text-base text-ink outline-none transition placeholder:text-ink/40 focus:border-magenta",
                error ? "border-red-400" : "border-ink/15",
              )}
            />
            <button type="submit" disabled={busy} className={buttonClass("primary", "lg")}>
              {t("home.newsletterCta")}
            </button>
          </form>
        )}
        {error ? <p className="mt-3 text-sm text-red-600">{t(error)}</p> : null}
        {!done ? <p className="mt-4 text-xs text-ink/50">{t("home.newsletterNote")}</p> : null}
      </Reveal>
    </section>
  );
}
