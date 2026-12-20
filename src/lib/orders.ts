// Server-only checkout logic: validates the cart against live catalog data,
// stores the order, and builds the WhatsApp message.
import { randomBytes } from "crypto";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { orders, products, type OrderItem, type Order } from "@/db/schema";
import type { CheckoutInput } from "@/lib/validation";
import { digitsOnly, formatMoney, getStockStatus, maxPurchaseQuantity, sizeLabel, SITE } from "@/lib/shared";
import { getSettings } from "@/lib/data";

export class CheckoutError extends Error {
  constructor(public readonly key: string) {
    super(key);
  }
}

function orderCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(6);
  let code = "";
  for (const byte of bytes) code += alphabet[byte % alphabet.length];
  return `TA-${code}`;
}

export function buildWhatsAppMessage(input: {
  code: string;
  customer: CheckoutInput["customer"];
  items: OrderItem[];
  totalCents: number;
}): string {
  const c = input.customer;
  const address = [c.address1, c.address2, c.city, c.state, c.zip, c.country].filter(Boolean).join(", ");
  const lines = input.items.map(
    (item, index) =>
      `${index + 1}. ${item.nameEs} - ${item.size ? `Talla ${sizeLabel(item.size, "es")}` : "Sin talla"}${
        item.color ? ` - Color ${item.color}` : ""
      } x${item.quantity} - ${formatMoney(item.lineTotalCents, "es")}`,
  );
  return [
    "*NUEVO PEDIDO - TIPICOS ALEXA*",
    `Pedido: ${input.code}`,
    `Nombre: ${c.fullName}`,
    `Email: ${c.email}`,
    `Teléfono: ${c.phone}`,
    `Dirección: ${address}`,
    c.notes ? `Notas: ${c.notes}` : null,
    "",
    "*PRODUCTOS:*",
    ...lines,
    "",
    `*TOTAL: ${formatMoney(input.totalCents, "es")}*`,
    "Gracias!",
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${digitsOnly(number)}?text=${encodeURIComponent(message)}`;
}

export async function createOrderFromCheckout(
  input: CheckoutInput,
): Promise<{ order: Order; whatsappUrl: string; message: string }> {
  const ids = [...new Set(input.items.map((i) => i.productId))];
  const rows = await db.select().from(products).where(inArray(products.id, ids));
  const byId = new Map(rows.map((row) => [row.id, row]));

  const items: OrderItem[] = input.items.map((line) => {
    const product = byId.get(line.productId);
    if (!product || !product.active) throw new CheckoutError("err.productUnavailable");

    const status = getStockStatus(product.stockQuantity, product.stockOverride as never);
    const max = maxPurchaseQuantity(product.stockQuantity, status);
    if (max === 0 || line.quantity > max) throw new CheckoutError("err.outOfStock");

    const sizes = (product.sizes ?? []) as string[];
    const colors = (product.colors ?? []) as string[];
    if (sizes.length > 0 && (!line.size || !sizes.includes(line.size))) throw new CheckoutError("err.sizeRequired");
    if (colors.length > 0 && (!line.color || !colors.includes(line.color))) throw new CheckoutError("err.colorRequired");

    const images = (product.images ?? []) as Array<{ url: string }>;
    return {
      productId: product.id,
      sku: product.sku,
      nameEs: product.nameEs,
      nameEn: product.nameEn,
      image: images[0]?.url ?? null,
      size: sizes.length > 0 ? line.size ?? null : null,
      color: colors.length > 0 ? line.color ?? null : null,
      quantity: line.quantity,
      unitPriceCents: product.priceCents,
      lineTotalCents: product.priceCents * line.quantity,
    };
  });

  const subtotalCents = items.reduce((sum, item) => sum + item.lineTotalCents, 0);
  const customer = input.customer;
  const settings = await getSettings();
  const number = settings.whatsappNumber || digitsOnly(SITE.whatsappFallback);
  const code = orderCode();
  const message = buildWhatsAppMessage({ code, customer, items, totalCents: subtotalCents });

  const [order] = await db
    .insert(orders)
    .values({
      code,
      fullName: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      address1: customer.address1,
      address2: customer.address2 ?? "",
      city: customer.city,
      state: customer.state,
      zip: customer.zip,
      country: customer.country,
      notes: customer.notes ?? "",
      items,
      subtotalCents,
      totalCents: subtotalCents,
      locale: input.locale,
    })
    .returning();

  return { order, whatsappUrl: buildWhatsAppUrl(number, message), message };
}
