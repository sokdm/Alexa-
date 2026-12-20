"use client";

// Shared visual primitives: brand logo, preloader, marquee, scroll reveal,
// magnetic wrapper, button styles, and section headings.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useSpring } from "framer-motion";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/shared";

export function LogoMark({ className = "" }: { className?: string }) {
  const raw = useId();
  const id = raw.replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F7E2A3" />
          <stop offset="0.5" stopColor="#D9A441" />
          <stop offset="1" stopColor="#8A5D12" />
        </linearGradient>
        <pattern id={`${id}-weave`} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#C8104D" />
          <path d="M0 0L4 4L0 8M8 0L4 4L8 8" fill="none" stroke="#0E9A97" strokeWidth="1.3" />
          <rect x="3" y="3" width="2" height="2" fill="#D9A441" />
        </pattern>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#1C0F16" />
      <rect x="2.9" y="2.9" width="58.2" height="58.2" rx="15" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="1.4" />
      <path d="M9 25 C 18 10, 34 6, 50 12" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M50 12 L58 7 L54 14 Z" fill={`url(#${id}-gold)`} />
      <circle cx="49" cy="15.5" r="2.2" fill={`url(#${id}-gold)`} />
      <text
        x="32"
        y="51"
        textAnchor="middle"
        style={{ fontFamily: "var(--font-fraunces), Georgia, serif", fontWeight: 700, fontSize: "40px" }}
        fill={`url(#${id}-weave)`}
      >
        A
      </text>
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <LogoMark className="h-10 w-10 shrink-0 drop-shadow-[0_6px_14px_rgba(217,164,65,0.35)] md:h-11 md:w-11" />
      <span className="font-display text-[1.3rem] font-semibold leading-none tracking-tight text-gold-foil md:text-[1.6rem]">
        Típicos Alexa
      </span>
    </span>
  );
}

const WEAVE_COLORS = ["#C8104D", "#0E9A97", "#D9A441", "#7C2AED", "#FF6B35"];

export function Preloader() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.sessionStorage.getItem("ta-preloaded")) return;
    window.sessionStorage.setItem("ta-preloaded", "1");
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 2400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="preloader"
          aria-hidden="true"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ivory"
          exit={{ y: "-100%", transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } }}
        >
          <div className="relative h-40 w-40">
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.span
                key={`warp-${i}`}
                className="absolute bottom-0 top-0 w-[3px] origin-top rounded-full"
                style={{ left: `${(i + 0.5) * 16.6}%`, backgroundColor: WEAVE_COLORS[i % WEAVE_COLORS.length] }}
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 0.85 }}
                transition={{ duration: 0.6, delay: i * 0.12, ease: "easeOut" }}
              />
            ))}
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.span
                key={`weft-${i}`}
                className="absolute left-0 right-0 h-[3px] origin-left rounded-full"
                style={{ top: `${(i + 0.5) * 16.6}%`, backgroundColor: WEAVE_COLORS[(i + 2) % WEAVE_COLORS.length] }}
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 0.6 }}
                transition={{ duration: 0.5, delay: 0.8 + i * 0.1, ease: "easeOut" }}
              />
            ))}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 1.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="rounded-3xl bg-ivory p-3 shadow-[0_20px_50px_-20px_rgba(28,15,22,0.4)]">
                <LogoMark className="h-16 w-16" />
              </div>
            </motion.div>
          </div>
          <motion.p
            className="mt-6 font-display text-lg text-ink"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.8, duration: 0.5 }}
          >
            {t("preloader.line1")}
          </motion.p>
          <motion.p
            className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-ink/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 0.4 }}
          >
            {t("preloader.line2")}
          </motion.p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function Marquee() {
  const { t } = useI18n();
  const text = t("marquee.text");
  const segments = Array.from({ length: 4 }, (_, i) => (
    <span key={i} className="shrink-0 px-6 font-semibold uppercase tracking-[0.25em]">
      {text}
    </span>
  ));
  return (
    <div className="overflow-hidden border-y border-gold/30 bg-ink py-4 text-gold" aria-label={text}>
      <div className="marquee-track flex w-max items-center">
        {segments}
        {segments}
      </div>
    </div>
  );
}

export function Reveal({
  children,
  delay = 0,
  className = "",
  y = 36,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Magnetic({
  children,
  className = "",
  strength = 0.25,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 18, mass: 0.4 });

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className={cn("inline-block", className)}
      onMouseMove={(event) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
        y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

export function buttonClass(
  variant: "primary" | "secondary" | "ghost" | "light" = "primary",
  size: "md" | "lg" = "md",
): string {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide transition duration-300 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-turquoise";
  const sizes = size === "lg" ? "px-8 py-4 text-base" : "px-6 py-3 text-sm";
  const variants = {
    primary: "bg-magenta text-white shadow-[0_14px_30px_-12px_rgba(200,16,77,0.7)] hover:bg-[#A50D3F]",
    secondary: "bg-turquoise text-white hover:bg-[#0B7D7B]",
    ghost: "border border-ink/15 text-ink hover:border-magenta hover:text-magenta",
    light: "bg-white text-ink shadow-md hover:bg-gold hover:text-ink",
  } as const;
  return cn(base, sizes, variants[variant]);
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  text?: string;
  align?: "center" | "left";
}) {
  return (
    <Reveal className={cn("max-w-2xl", align === "center" ? "mx-auto text-center" : "text-left")}>
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-magenta">{eyebrow}</p>
      <h2 className="mt-4 font-display text-4xl leading-[1.05] text-ink md:text-5xl">{title}</h2>
      {text ? <p className="mt-5 text-base leading-relaxed text-ink/70 md:text-lg">{text}</p> : null}
    </Reveal>
  );
}
