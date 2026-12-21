// Zod schemas shared by the browser and the API. Messages are i18n keys
// (prefixed with "err.") so the UI can translate them.
import { z } from "zod";
import { CATEGORY_SLUGS, SIZE_CODES, STOCK_OVERRIDES } from "@/lib/shared";

const text = (max: number) => z.string().trim().max(max, "err.tooLong");

export const productSchema = z
  .object({
    nameEs: z.string().trim().min(2, "err.nameMin").max(140, "err.tooLong"),
    nameEn: z.string().trim().min(2, "err.nameMin").max(140, "err.tooLong"),
    descriptionEs: text(4000),
    descriptionEn: text(4000),
    category: z.enum(CATEGORY_SLUGS, { message: "err.required" }),
    sku: z
      .string()
      .trim()
      .min(2, "err.sku")
      .max(40, "err.sku")
      .regex(/^[A-Za-z0-9_-]+$/, "err.sku"),
    price: z.number({ message: "err.number" }).min(0.5, "err.price").max(100000, "err.price"),
    comparePrice: z
      .number({ message: "err.number" })
      .min(0.5, "err.price")
      .max(100000, "err.price")
      .nullable()
      .optional(),
    stockQuantity: z.number({ message: "err.number" }).int("err.number").min(0, "err.stock").max(100000, "err.stock"),
    stockOverride: z.enum(STOCK_OVERRIDES, { message: "err.required" }),
    sizes: z.array(z.enum(SIZE_CODES)).max(5).default([]),
    colors: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
    images: z
      .array(z.object({ url: z.string().url("err.url"), publicId: z.string().nullable().optional() }))
      .max(12)
      .default([]),
    featured: z.boolean(),
    active: z.boolean(),
  })
  .refine((d) => d.comparePrice == null || d.comparePrice > d.price, {
    message: "err.compareHigher",
    path: ["comparePrice"],
  });

export type ProductInput = z.infer<typeof productSchema>;

export const customerSchema = z.object({
  fullName: z.string().trim().min(2, "err.required").max(120, "err.tooLong"),
  email: z.string().trim().toLowerCase().email("err.email").max(160, "err.tooLong"),
  phone: z
    .string()
    .trim()
    .min(7, "err.phone")
    .max(30, "err.phone")
    .regex(/^[+()\-\s\d.]+$/, "err.phone"),
  address1: z.string().trim().min(3, "err.required").max(200, "err.tooLong"),
  address2: text(200).optional(),
  city: z.string().trim().min(2, "err.required").max(100, "err.tooLong"),
  state: z.string().trim().min(2, "err.required").max(100, "err.tooLong"),
  zip: z.string().trim().min(3, "err.zip").max(12, "err.zip"),
  country: z.string().trim().min(2, "err.required").max(100, "err.tooLong"),
  notes: text(1000).optional(),
});

export type CustomerInput = z.infer<typeof customerSchema>;

export const checkoutSchema = z.object({
  customer: customerSchema,
  items: z
    .array(
      z.object({
        productId: z.string().regex(/^[a-f\d]{24}$/i, "err.invalid"),
        size: z.string().max(20).nullable().optional(),
        color: z.string().max(40).nullable().optional(),
        quantity: z.number().int().min(1, "err.quantity").max(99, "err.quantity"),
      }),
    )
    .min(1, "err.cartEmpty")
    .max(50, "err.invalid"),
  locale: z.enum(["es", "en"]).default("es"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("err.email"),
  password: z.string().min(8, "err.passwordMin").max(200, "err.tooLong"),
});

export const adminOtpRequestSchema = loginSchema;
export const adminOtpVerifySchema = z.object({
  email: z.string().trim().toLowerCase().email("err.email"),
  code: z.string().regex(/^\d{6}$/, "err.invalid"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "err.required").max(200, "err.tooLong"),
  newPassword: z.string().min(8, "err.passwordMin").max(200, "err.tooLong"),
});

export const settingsSchema = z.object({
  whatsappNumber: z
    .string()
    .trim()
    .min(10, "err.phone")
    .max(20, "err.phone")
    .regex(/^[+()\-\s\d.]+$/, "err.phone"),
  announcementEs: text(200),
  announcementEn: text(200),
});

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email("err.email").max(160, "err.tooLong"),
  locale: z.enum(["es", "en"]).default("es"),
});

// Converts Zod issues into a { field: i18nKey } map for form rendering.
export function issuesToFields(issues: Array<{ path: PropertyKey[]; message: string }>) {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".") || "form";
    if (!fields[key]) fields[key] = issue.message.startsWith("err.") ? issue.message : "err.invalid";
  }
  return fields;
}
