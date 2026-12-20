"use client";

// Settings: WhatsApp number, store announcement, password change, and the reset note.
import { useEffect, useState, type FormEvent } from "react";
import { useI18n } from "@/i18n";
import { useToast } from "@/components/providers";
import { buttonClass } from "@/components/ui";
import { changePasswordSchema, issuesToFields, settingsSchema } from "@/lib/validation";
import { cn } from "@/lib/shared";

const inputClass =
  "w-full rounded-xl border bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-magenta";
const labelClass = "text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink/60";

export default function SettingsPage() {
  const { t } = useI18n();
  const { toast } = useToast();
  const [loaded, setLoaded] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [announcementEs, setAnnouncementEs] = useState("");
  const [announcementEn, setAnnouncementEn] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/settings")
      .then((response) => response.json())
      .then((data: { settings?: { whatsappNumber: string; announcementEs: string; announcementEn: string } }) => {
        if (!active || !data.settings) return;
        setWhatsappNumber(data.settings.whatsappNumber);
        setAnnouncementEs(data.settings.announcementEs);
        setAnnouncementEn(data.settings.announcementEn);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = settingsSchema.safeParse({ whatsappNumber, announcementEs, announcementEn });
    if (!parsed.success) {
      setErrors(issuesToFields(parsed.error.issues));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
      if (!response.ok) {
        if (data.fields) setErrors(data.fields);
        toast(t(data.error ?? "err.server"), "error");
        return;
      }
      toast(t("toast.settingsSaved"));
    } catch {
      toast(t("err.network"), "error");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = changePasswordSchema.safeParse({ currentPassword, newPassword });
    if (!parsed.success) {
      setPasswordErrors(issuesToFields(parsed.error.issues));
      return;
    }
    setPasswordErrors({});
    setChanging(true);
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
      if (!response.ok) {
        if (data.fields) setPasswordErrors(data.fields);
        toast(t(data.error ?? "err.server"), "error");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      toast(t("toast.passwordChanged"));
    } catch {
      toast(t("err.network"), "error");
    } finally {
      setChanging(false);
    }
  };

  if (!loaded) {
    return <p className="text-sm text-ink/50">{t("admin.settings.loading")}</p>;
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-4xl text-ink">{t("admin.settings.title")}</h1>
        <p className="mt-2 text-sm text-ink/60">{t("admin.settings.subtitle")}</p>
      </div>

      <form onSubmit={saveSettings} noValidate className="space-y-6 rounded-[1.75rem] border border-ink/10 bg-white p-6 shadow-sm md:p-8">
        <h2 className="font-display text-2xl text-ink">{t("admin.settings.storeTitle")}</h2>

        <div className="space-y-2">
          <label htmlFor="s-whatsapp" className={labelClass}>
            {t("admin.settings.whatsapp")}
          </label>
          <input
            id="s-whatsapp"
            inputMode="tel"
            value={whatsappNumber}
            onChange={(event) => setWhatsappNumber(event.target.value)}
            className={cn(inputClass, errors.whatsappNumber ? "border-red-400" : "border-ink/15")}
          />
          <p className="text-xs text-ink/45">{t("admin.settings.whatsappHint")}</p>
          {errors.whatsappNumber ? <p className="text-xs text-red-600">{t(errors.whatsappNumber)}</p> : null}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="s-ann-es" className={labelClass}>
              {t("admin.settings.announcementEs")}
            </label>
            <input id="s-ann-es" value={announcementEs} onChange={(event) => setAnnouncementEs(event.target.value)} className={cn(inputClass, "border-ink/15")} />
          </div>
          <div className="space-y-2">
            <label htmlFor="s-ann-en" className={labelClass}>
              {t("admin.settings.announcementEn")}
            </label>
            <input id="s-ann-en" value={announcementEn} onChange={(event) => setAnnouncementEn(event.target.value)} className={cn(inputClass, "border-ink/15")} />
          </div>
        </div>
        <p className="text-xs text-ink/45">{t("admin.settings.announcementHint")}</p>

        <button type="submit" disabled={saving} className={buttonClass("primary")}>
          {saving ? t("admin.settings.saving") : t("admin.settings.save")}
        </button>
      </form>

      <form onSubmit={changePassword} noValidate className="space-y-6 rounded-[1.75rem] border border-ink/10 bg-white p-6 shadow-sm md:p-8">
        <h2 className="font-display text-2xl text-ink">{t("admin.settings.passwordTitle")}</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="pw-current" className={labelClass}>
              {t("admin.settings.currentPassword")}
            </label>
            <input
              id="pw-current"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className={cn(inputClass, passwordErrors.currentPassword ? "border-red-400" : "border-ink/15")}
            />
            {passwordErrors.currentPassword ? <p className="text-xs text-red-600">{t(passwordErrors.currentPassword)}</p> : null}
          </div>
          <div className="space-y-2">
            <label htmlFor="pw-new" className={labelClass}>
              {t("admin.settings.newPassword")}
            </label>
            <input
              id="pw-new"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className={cn(inputClass, passwordErrors.newPassword ? "border-red-400" : "border-ink/15")}
            />
            {passwordErrors.newPassword ? <p className="text-xs text-red-600">{t(passwordErrors.newPassword)}</p> : null}
          </div>
        </div>
        <button type="submit" disabled={changing} className={buttonClass("secondary")}>
          {changing ? t("admin.settings.changing") : t("admin.settings.changePassword")}
        </button>
      </form>

      <div className="rounded-[1.75rem] border border-gold/40 bg-gold/10 p-6 md:p-8">
        <h2 className="font-display text-xl text-ink">{t("admin.settings.resetTitle")}</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink/75">{t("admin.settings.resetText")}</p>
      </div>
    </div>
  );
}
