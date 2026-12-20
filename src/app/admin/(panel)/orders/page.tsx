"use client";

// Orders manager: view every checkout order, read customer details, message the customer, or delete.
import { useEffect, useState } from "react";
import { ChevronDown, MessageCircle, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n";
import { useToast } from "@/components/providers";
import { cn, digitsOnly, sizeLabel } from "@/lib/shared";

type OrderItem = {
  nameEs: string;
  nameEn: string;
  sku: string;
  size: string | null;
  color: string | null;
  quantity: number;
  lineTotalCents: number;
};

type Order = {
  id: string;
  code: string;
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
  items: OrderItem[];
  totalCents: number;
  locale: string;
  createdAt: string;
};

export default function OrdersPage() {
  const { t, money, locale } = useI18n();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/orders")
      .then((response) => response.json())
      .then((data: { orders?: Order[] }) => {
        if (active) setOrders(data.orders ?? []);
      })
      .catch(() => {
        if (active) setOrders([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const remove = async (order: Order) => {
    if (!window.confirm(t("admin.orders.confirmDelete"))) return;
    setBusyId(order.id);
    try {
      const response = await fetch(`/api/orders/${order.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("delete_failed");
      setOrders((previous) => (previous ? previous.filter((item) => item.id !== order.id) : previous));
      toast(t("toast.orderDeleted"));
    } catch {
      toast(t("toast.error"), "error");
    } finally {
      setBusyId(null);
    }
  };

  if (orders === null) {
    return <p className="text-sm text-ink/50">{t("admin.orders.loading")}</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl text-ink">{t("admin.orders.title")}</h1>
        <p className="mt-2 text-sm text-ink/60">{t("admin.orders.subtitle")}</p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-ink/20 bg-white p-12 text-center text-ink/55">
          {t("admin.orders.empty")}
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const open = openId === order.id;
            const whatsappDigits = digitsOnly(order.phone);
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
            return (
              <li key={order.id} className="overflow-hidden rounded-[1.5rem] border border-ink/10 bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : order.id)}
                  aria-expanded={open}
                  className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left transition hover:bg-ivory/50 md:p-6"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-magenta">{order.code}</p>
                    <p className="mt-1 font-display text-xl text-ink">{order.fullName}</p>
                    <p className="text-xs text-ink/50">
                      {new Date(order.createdAt).toLocaleString(locale === "en" ? "en-US" : "es-US")} · {t("admin.orders.count", { count: itemCount })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-display text-2xl text-ink">{money(order.totalCents)}</p>
                    <ChevronDown size={18} className={cn("text-ink/50 transition", open && "rotate-180")} aria-hidden="true" />
                  </div>
                </button>

                {open ? (
                  <div className="grid gap-8 border-t border-ink/10 bg-ivory/40 p-5 md:grid-cols-2 md:p-8">
                    <div className="space-y-4 text-sm">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/55">{t("admin.orders.customer")}</h3>
                      <p>
                        <span className="text-ink/50">{t("admin.orders.email")}: </span>
                        <a href={`mailto:${order.email}`} className="font-medium text-magenta hover:underline">
                          {order.email}
                        </a>
                      </p>
                      <p>
                        <span className="text-ink/50">{t("admin.orders.phone")}: </span>
                        <span className="font-medium text-ink">{order.phone}</span>
                      </p>
                      <p>
                        <span className="text-ink/50">{t("admin.orders.address")}: </span>
                        <span className="text-ink">
                          {[order.address1, order.address2, order.city, order.state, order.zip, order.country]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </p>
                      {order.notes ? (
                        <p>
                          <span className="text-ink/50">{t("admin.orders.notes")}: </span>
                          <span className="text-ink">{order.notes}</span>
                        </p>
                      ) : null}
                      <div className="flex flex-wrap gap-3 pt-2">
                        <a
                          href={`https://wa.me/${whatsappDigits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95"
                        >
                          <MessageCircle size={16} aria-hidden="true" />
                          {t("admin.orders.whatsappCustomer")}
                        </a>
                        <button
                          type="button"
                          onClick={() => remove(order)}
                          disabled={busyId === order.id}
                          className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                          {t("admin.orders.delete")}
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/55">{t("admin.orders.items")}</h3>
                      <ul className="mt-4 divide-y divide-ink/10">
                        {order.items.map((item, index) => (
                          <li key={`${item.sku}-${index}`} className="flex items-start justify-between gap-4 py-3 text-sm">
                            <div>
                              <p className="font-semibold text-ink">{locale === "en" ? item.nameEn : item.nameEs}</p>
                              <p className="text-xs text-ink/55">
                                {item.size ? `${t("cart.sizeLabel")}: ${sizeLabel(item.size, locale === "en" ? "en" : "es")}` : null}
                                {item.size && item.color ? " · " : null}
                                {item.color ? `${t("cart.colorLabel")}: ${item.color}` : null}
                                {" · "}x{item.quantity}
                              </p>
                            </div>
                            <p className="font-semibold text-ink">{money(item.lineTotalCents)}</p>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-4">
                        <span className="text-sm font-semibold uppercase tracking-[0.15em] text-ink/60">{t("admin.orders.total")}</span>
                        <span className="font-display text-2xl text-ink">{money(order.totalCents)}</span>
                      </div>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
