import { Schema, model, models, type Types } from "mongoose";

const productSchema = new Schema({
  slug: { type: String, required: true, unique: true, index: true },
  nameEs: { type: String, required: true },
  nameEn: { type: String, required: true },
  descriptionEs: { type: String, default: "" },
  descriptionEn: { type: String, default: "" },
  category: { type: String, required: true, index: true },
  priceCents: { type: Number, required: true },
  compareAtCents: { type: Number, default: null },
  sku: { type: String, required: true, unique: true },
  stockQuantity: { type: Number, default: 0 },
  stockOverride: { type: String, enum: ["auto", "in_stock", "low_stock", "out_of_stock"], default: "auto" },
  sizes: { type: [String], default: [] },
  colors: { type: [String], default: [] },
  images: { type: [{ url: { type: String, required: true }, publicId: { type: String, default: null } }], default: [] },
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true });

const orderItemSchema = new Schema({
  productId: { type: String, required: true }, sku: { type: String, required: true },
  nameEs: { type: String, required: true }, nameEn: { type: String, required: true },
  image: { type: String, default: null }, size: { type: String, default: null }, color: { type: String, default: null },
  quantity: { type: Number, required: true }, unitPriceCents: { type: Number, required: true }, lineTotalCents: { type: Number, required: true },
}, { _id: false });

const orderSchema = new Schema({
  code: { type: String, required: true, unique: true, index: true }, fullName: { type: String, required: true },
  email: { type: String, required: true }, phone: { type: String, required: true }, address1: { type: String, required: true },
  address2: { type: String, default: "" }, city: { type: String, required: true }, state: { type: String, required: true },
  zip: { type: String, required: true }, country: { type: String, required: true }, notes: { type: String, default: "" },
  items: { type: [orderItemSchema], required: true }, subtotalCents: { type: Number, required: true },
  totalCents: { type: Number, required: true }, locale: { type: String, default: "es" },
}, { timestamps: { createdAt: true, updatedAt: false } });

const adminSchema = new Schema({
  role: { type: String, default: "admin", unique: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  emailVerified: { type: Boolean, default: false },
}, { timestamps: true });

const adminOtpSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  codeHash: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  lastSentAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
}, { timestamps: true });
adminOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const settingsSchema = new Schema({
  whatsappNumber: { type: String, required: true, default: "12524238075" },
  announcementEs: { type: String, default: "" }, announcementEn: { type: String, default: "" },
}, { timestamps: true });

const newsletterSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  locale: { type: String, default: "es" },
}, { timestamps: { createdAt: true, updatedAt: false } });

export type Product = {
  _id: Types.ObjectId; slug: string; nameEs: string; nameEn: string; descriptionEs: string; descriptionEn: string;
  category: string; priceCents: number; compareAtCents: number | null; sku: string; stockQuantity: number;
  stockOverride: string; sizes: string[]; colors: string[]; images: ProductImage[]; featured: boolean; active: boolean;
  createdAt: Date; updatedAt: Date;
};
export type Order = {
  _id: Types.ObjectId; code: string; fullName: string; email: string; phone: string; address1: string; address2: string;
  city: string; state: string; zip: string; country: string; notes: string; items: OrderItem[];
  subtotalCents: number; totalCents: number; locale: string; createdAt: Date;
};
export type Admin = { _id: Types.ObjectId; email: string; passwordHash: string; createdAt: Date; updatedAt: Date };
export type Settings = { _id: Types.ObjectId; whatsappNumber: string; announcementEs: string; announcementEn: string; createdAt: Date; updatedAt: Date };
export type OrderItem = { productId: string; sku: string; nameEs: string; nameEn: string; image: string | null; size: string | null; color: string | null; quantity: number; unitPriceCents: number; lineTotalCents: number };
export type ProductImage = { url: string; publicId: string | null };

// Avoid deeply inferred Mongoose model generics during Next's production typecheck.
export const ProductModel = (models.Product ?? model("Product", productSchema)) as any;
export const OrderModel = (models.Order ?? model("Order", orderSchema)) as any;
export const AdminModel = (models.Admin ?? model("Admin", adminSchema)) as any;
export const AdminOtpModel = (models.AdminOtp ?? model("AdminOtp", adminOtpSchema)) as any;
export const SettingsModel = (models.Settings ?? model("Settings", settingsSchema)) as any;
export const NewsletterSubscriberModel = models.NewsletterSubscriber ?? model("NewsletterSubscriber", newsletterSchema);
