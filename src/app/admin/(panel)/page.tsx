"use client";

// Admin dashboard: stock and order statistics plus the latest orders.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useI18n } from "@/i18n";
import { buttonClass } from "@/components/ui";
import type { ProductView } from "@/lib/shared";

type OrderSummary = {
  id: string;
  code: string;
  fullName: string;
  totalCents: number;
  createdAt: string;
  items: Array<{ quantity: number }>;
};

export default function DashboardPage() {
  const { t, money, locale } = useI18n();
  const [products, setProducts] = useState<ProductView[] | null>(null);
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/products?admin=1").then((response) => response.json()),
      fetch("/api/orders").then((response) => response.json()),
    ])
      .then(([productData, orderData]) => {
        if (!active) return;
        setProducts((productData as { products?: ProductView[] }).products ?? []);
        setOrders((orderData as { orders?: OrderSummary[] }).orders ?? []);
      })
      .catch(() => {
        if (!active) return;
        setProducts([]);
        setOrders([]);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!products || !orders) {
    return <p className="text-sm text-ink/50">{t("admin.dash.loading")}</p>;
  }

  const inStock = products.filter((p) => p.stockStatus === "in_stock").length;
  const lowStock = products.filter((p) => p.stockStatus === "low_stock").length;
  const outOfStock = products.filter((p) => p.stockStatus === "out_of_stock").length;

  const stats = [
    { label: t("admin.dash.totalProducts"), value: products.length, tone: "bg-ink text-ivory" },
    { label: t("admin.dash.inStock"), value: inStock, tone: "bg-emerald-50 text-emerald-800" },
    { label: t("admin.dash.lowStock"), value: lowStock, tone: "bg-amber-50 text-amber-800" },
    { label: t("admin.dash.outOfStock"), value: outOfStock, tone: "bg-red-50 text-red-700" },
    { label: t("admin.dash.totalOrders"), value: orders.length, tone: "bg-magenta text-white" },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-4xl text-ink">{t("admin.dash.title")}</h1>
          <p className="mt-2 text-sm text-ink/60">{t("admin.dash.subtitle")}</p>
        </div>
        <Link href="/admin/products/new" className={buttonClass("primary")}>
          <Plus size={16} aria-hidden="true" />
          {t("admin.dash.newProduct")}
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className={`rounded-[1.5rem] p-6 shadow-sm ${stat.tone}`}>
            <p className="font-display text-4xl">{stat.value}</p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] opacity-80">{stat.label}</p>
          </div>
        ))}
      </div>

      <section className="rounded-[1.75rem] border border-ink/10 bg-white p-6 shadow-sm md:p-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-ink">{t("admin.dash.recentOrders")}</h2>
          <Link href="/admin/orders" className="text-sm font-semibold text-magenta hover:underline">
            {t("admin.dash.viewAll")}
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="mt-6 text-sm text-ink/55">{t("admin.dash.noOrders")}</p>
        ) : (
          <ul className="mt-6 divide-y divide-ink/10">
            {orders.slice(0, 5).map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-semibold text-ink">{order.fullName}</p>
                  <p className="text-xs uppercase tracking-[0.15em] text-ink/50">
                    {order.code} · {new Date(order.createdAt).toLocaleDateString(locale === "en" ? "en-US" : "es-US")}
                  </p>
                </div>
                <p className="font-display text-xl text-ink">{money(order.totalCents)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
