"use client";

// Protected admin shell: sidebar navigation, language switcher, session check, and sign-out.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ClipboardList, LayoutDashboard, LogOut, Menu, Package, Settings, Store, X } from "lucide-react";
import { useI18n } from "@/i18n";
import { useToast } from "@/components/providers";
import { Logo } from "@/components/ui";
import { LanguageSwitcher } from "@/components/site-header";
import { cn } from "@/lib/shared";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const [email, setEmail] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then(async (response) => {
        if (!response.ok) {
          router.replace("/admin/login");
          return;
        }
        const data = (await response.json()) as { admin?: { email?: string } };
        if (active) setEmail(data.admin?.email ?? null);
      })
      .catch(() => router.replace("/admin/login"));
    return () => {
      active = false;
    };
  }, [router]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast(t("toast.loggedOut"));
    router.replace("/admin/login");
    router.refresh();
  };

  const items = [
    { href: "/admin", label: t("admin.nav.dashboard"), icon: LayoutDashboard, exact: true },
    { href: "/admin/products", label: t("admin.nav.products"), icon: Package, exact: false },
    { href: "/admin/orders", label: t("admin.nav.orders"), icon: ClipboardList, exact: false },
    { href: "/admin/settings", label: t("admin.nav.settings"), icon: Settings, exact: false },
  ];

  const isActive = (href: string, exact: boolean) => (exact ? pathname === href : pathname.startsWith(href));

  const navList = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition",
              active ? "bg-gold text-ink" : "text-ivory/70 hover:bg-white/5 hover:text-ivory",
            )}
          >
            <Icon size={18} aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#FBF6EF] text-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col justify-between bg-ink p-6 text-ivory lg:flex">
        <div className="space-y-10">
          <Logo />
          {navList()}
        </div>
        <div className="space-y-4 border-t border-white/10 pt-6">
          {email ? (
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.2em] text-ivory/45">{t("admin.nav.signedInAs")}</p>
              <p className="truncate text-sm text-ivory/80">{email}</p>
            </div>
          ) : null}
          <Link href="/" className="flex items-center gap-3 text-sm text-ivory/70 transition hover:text-gold">
            <Store size={16} aria-hidden="true" />
            {t("admin.nav.store")}
          </Link>
          <button type="button" onClick={logout} className="flex items-center gap-3 text-sm text-ivory/70 transition hover:text-red-300">
            <LogOut size={16} aria-hidden="true" />
            {t("admin.nav.logout")}
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-ink/10 bg-ivory/90 px-4 py-3 backdrop-blur lg:px-10">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t("admin.nav.menu")}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white"
            >
              <Menu size={18} />
            </button>
            <Logo className="scale-90" />
          </div>
          <p className="hidden text-xs font-semibold uppercase tracking-[0.25em] text-ink/50 lg:block">
            Típicos Alexa · Admin
          </p>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Link
              href="/"
              className="hidden items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:border-magenta hover:text-magenta sm:inline-flex lg:hidden"
            >
              <Store size={14} aria-hidden="true" />
              {t("admin.nav.store")}
            </Link>
          </div>
        </header>

        <main className="px-4 py-8 lg:px-10 lg:py-10">{children}</main>
      </div>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label={t("common.close")} onClick={() => setMenuOpen(false)} className="absolute inset-0 bg-ink/60" />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col justify-between bg-ink p-6 text-ivory">
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <Logo />
                <button type="button" onClick={() => setMenuOpen(false)} aria-label={t("common.close")} className="rounded-full p-2 text-ivory/70">
                  <X size={20} />
                </button>
              </div>
              {navList(() => setMenuOpen(false))}
            </div>
            <button type="button" onClick={logout} className="flex items-center gap-3 text-sm text-ivory/70">
              <LogOut size={16} aria-hidden="true" />
              {t("admin.nav.logout")}
            </button>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
