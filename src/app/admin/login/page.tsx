"use client";

// Admin sign-in and one-time verified setup for the first administrator.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { useI18n } from "@/i18n";
import { Logo, buttonClass } from "@/components/ui";
import { loginSchema } from "@/lib/validation";
import { cn } from "@/lib/shared";

const inputClass =
  "w-full rounded-2xl border bg-white px-4 py-3.5 text-base text-ink outline-none transition placeholder:text-ink/35 focus:border-magenta";

export default function AdminLoginPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [setupChecked, setSetupChecked] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [resetMode, setResetMode] = useState(false);

  useEffect(() => {
    fetch("/api/auth/setup-status")
      .then((response) => response.json())
      .then((data: { setupRequired?: boolean }) => setSetupRequired(Boolean(data.setupRequired)))
      .catch(() => setFormError("err.server"))
      .finally(() => setSetupChecked(true));
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setBusy(true);
    try {
      const needsOtp = setupRequired || resetMode;
      const response = await fetch(needsOtp ? (codeSent ? "/api/auth/verify-code" : "/api/auth/request-code") : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(codeSent ? { email: parsed.data.email, code } : parsed.data),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setFormError(data.error ?? "err.server");
        setBusy(false);
        return;
      }
      if (needsOtp && !codeSent) {
        setCodeSent(true);
        setBusy(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setFormError("err.network");
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-5 py-16 text-ivory">
      <div className="textile-stripes pointer-events-none fixed inset-0 opacity-20" />
      <div className="relative w-full max-w-md">
        <div className="mb-10 flex flex-col items-center gap-5 text-center">
          <Logo />
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("admin.login.eyebrow")}</p>
          <h1 className="font-display text-4xl text-ivory">{t("admin.login.title")}</h1>
          <p className="text-sm leading-relaxed text-ivory/65">{t("admin.login.subtitle")}</p>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-[2rem] border border-gold/25 bg-white/5 p-7 backdrop-blur md:p-9">
          <div className="space-y-2">
            <label htmlFor="admin-email" className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ivory/60">
              {t("admin.login.email")}
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={fieldErrors.email ? true : undefined}
              className={cn(inputClass, "border-white/15 bg-white text-ink", fieldErrors.email && "border-red-400")}
            />
            {fieldErrors.email ? <p className="text-xs text-red-300">{t(fieldErrors.email)}</p> : null}
          </div>

          <div className="space-y-2">
            <label htmlFor="admin-password" className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ivory/60">
              {t("admin.login.password")}
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={fieldErrors.password ? true : undefined}
              className={cn(inputClass, "border-white/15 bg-white text-ink", fieldErrors.password && "border-red-400")}
            />
            {fieldErrors.password ? <p className="text-xs text-red-300">{t(fieldErrors.password)}</p> : null}
          </div>

          {formError ? (
            <p role="alert" className="rounded-2xl bg-red-500/15 px-4 py-3 text-sm text-red-200">
              {t(formError)}
            </p>
          ) : null}

          <button type="submit" disabled={busy || !setupChecked} className={cn(buttonClass("primary", "lg"), "w-full")}>
            <Lock size={16} aria-hidden="true" />
            {busy ? t("admin.login.submitting") : setupRequired || resetMode ? (codeSent ? t("admin.login.verifyCode") : t("admin.login.sendCode")) : t("admin.login.submit")}
          </button>

          {!setupRequired && !resetMode ? (
            <button type="button" onClick={() => { setResetMode(true); setFormError(null); }} className="w-full text-sm font-semibold text-gold hover:text-ivory">
              {t("admin.login.forgotPassword")}
            </button>
          ) : null}

          {(setupRequired || resetMode) && codeSent ? (
            <div className="space-y-2">
              <label htmlFor="admin-code" className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ivory/60">{t("admin.login.code")}</label>
              <input id="admin-code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} className={cn(inputClass, "border-white/15 bg-white text-ink")} />
            </div>
          ) : null}

          {setupRequired || resetMode ? <div className="rounded-2xl border border-gold/20 bg-gold/5 p-4 text-sm leading-relaxed text-ivory/70">
            <p className="font-semibold text-gold">{t("admin.login.firstTimeTitle")}</p>
            <p className="mt-1">{t(codeSent ? "admin.login.codeSentText" : resetMode ? "admin.login.resetText" : "admin.login.firstTimeText")}</p>
          </div> : null}
        </form>

        <Link href="/" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-ivory/60 transition hover:text-gold">
          <ArrowLeft size={16} aria-hidden="true" />
          {t("admin.login.back")}
        </Link>
      </div>
    </main>
  );
}
