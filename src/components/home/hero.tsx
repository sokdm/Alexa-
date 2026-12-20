"use client";

// Full-screen hero: staggered headline reveal, parallax textile imagery, floating motif, and stats.
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/i18n";
import { Magnetic, buttonClass } from "@/components/ui";
import { MEDIA, cn } from "@/lib/shared";

function FloatingMotif({ className = "" }: { className?: string }) {
  return (
    <motion.svg
      width="240"
      height="240"
      viewBox="0 0 220 220"
      aria-hidden="true"
      className={cn("opacity-70", className)}
      animate={{ rotate: [0, 8, 0], y: [0, -16, 0] }}
      transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <pattern id="hero-diamonds" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M14 0 L28 14 L14 28 L0 14 Z" fill="none" stroke="#0E9A97" strokeWidth="2" />
          <circle cx="14" cy="14" r="3" fill="#D9A441" />
        </pattern>
      </defs>
      <polygon points="110,6 214,110 110,214 6,110" fill="url(#hero-diamonds)" stroke="#C8104D" strokeWidth="1.5" />
    </motion.svg>
  );
}

export function Hero() {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yImage = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const ySecondary = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const yMotif = useTransform(scrollYProgress, [0, 1], [0, 220]);

  const title = t("hero.title");
  const words = title.split(" ");
  const stats = [
    { value: t("hero.statFollowers"), label: t("hero.statFollowersLabel") },
    { value: t("hero.statHandmade"), label: t("hero.statHandmadeLabel") },
    { value: t("hero.statShipping"), label: t("hero.statShippingLabel") },
  ];

  return (
    <section ref={ref} className="relative isolate overflow-hidden">
      <div className="textile-stripes pointer-events-none absolute inset-0 -z-10" />
      <motion.div style={{ y: yMotif }} className="pointer-events-none absolute -left-16 top-32 -z-10 hidden lg:block">
        <FloatingMotif />
      </motion.div>

      <div className="mx-auto grid min-h-[calc(100svh-5rem)] max-w-7xl items-center gap-12 px-5 pb-20 pt-10 md:px-8 lg:grid-cols-12 lg:pt-16">
        <div className="lg:col-span-6">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-white/70 px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.25em] text-magenta backdrop-blur"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-turquoise" aria-hidden="true" />
            {t("hero.eyebrow")}
          </motion.p>

          <h1 className="mt-6 font-display text-[clamp(2.6rem,6.2vw,5.4rem)] font-semibold leading-[0.98] tracking-tight text-ink">
            {words.map((word, index) => (
              <span key={`${word}-${index}`} className="mr-[0.25em] inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className={cn("inline-block", index === words.length - 1 && "italic text-magenta")}
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1, delay: 0.25 + index * 0.09, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7 }}
            className="mt-7 max-w-xl text-base leading-relaxed text-ink/70 md:text-lg"
          >
            {t("hero.subtitle")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.85 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Magnetic>
              <Link href="/shop" className={buttonClass("primary", "lg")}>
                {t("hero.shopNow")}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/#categories" className={buttonClass("ghost", "lg")}>
                {t("hero.viewCollection")}
              </Link>
            </Magnetic>
          </motion.div>

          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.1 }}
            className="mt-14 grid max-w-xl grid-cols-3 gap-4 border-t border-ink/10 pt-8"
          >
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="font-display text-3xl font-semibold text-ink md:text-4xl">{stat.value}</dt>
                <dd className="mt-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-ink/55 md:text-xs">
                  {stat.label}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        <div className="relative lg:col-span-6">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[520px]">
            <motion.div
              style={{ y: yImage }}
              className="absolute inset-0 overflow-hidden rounded-t-[999px] rounded-b-[2.5rem] border border-gold/50 shadow-[0_40px_80px_-30px_rgba(124,42,237,0.45)]"
            >
              <Image
                src={MEDIA.hero}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-ink/45 via-transparent to-transparent" />
            </motion.div>

            <motion.div
              style={{ y: ySecondary }}
              className="absolute -left-6 bottom-12 hidden h-44 w-36 overflow-hidden rounded-3xl border-4 border-ivory shadow-2xl sm:block md:-left-10"
            >
              <Image src={MEDIA.heroSecondary} alt="" fill sizes="150px" className="object-cover" />
            </motion.div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-2 top-10 rounded-2xl bg-white/90 px-5 py-3 shadow-xl backdrop-blur md:-right-6"
            >
              <p className="text-gold-foil font-display text-lg">{t("hero.floatingNote")}</p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
