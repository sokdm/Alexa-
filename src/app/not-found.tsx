"use client";

import Link from "next/link";
import { useI18n } from "@/i18n";
import { Logo, buttonClass } from "@/components/ui";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 text-center">
      <Logo />
      <p className="font-display text-7xl text-magenta">404</p>
      <p className="max-w-md text-ink/70">{t("err.notFound")}</p>
      <Link href="/" className={buttonClass("primary", "lg")}>
        {t("nav.home")}
      </Link>
    </main>
  );
}
