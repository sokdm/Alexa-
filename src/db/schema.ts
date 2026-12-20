import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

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
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true });

const settingsSchema = new Schema({
  whatsappNumber: { type: String, required: true, default: "12524238075" },
  announcementEs: { type: String, default: "" }, announcementEn: { type: String, default: "" },
}, { timestamps: true });

const newsletterSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  locale: { type: String, default: "es" },
}, { timestamps: { createdAt: true, updatedAt: false } });

type MongoDocumentFields = { _id: { toString(): string }; createdAt: Date; updatedAt: Date };
export type Product = InferSchemaType<typeof productSchema> & MongoDocumentFields;
export type Order = InferSchemaType<typeof orderSchema> & Omit<MongoDocumentFields, "updatedAt">;
export type Admin = InferSchemaType<typeof adminSchema> & MongoDocumentFields;
export type Settings = InferSchemaType<typeof settingsSchema> & MongoDocumentFields;
export type OrderItem = { productId: string; sku: string; nameEs: string; nameEn: string; image: string | null; size: string | null; color: string | null; quantity: number; unitPriceCents: number; lineTotalCents: number };
export type ProductImage = { url: string; publicId: string | null };

function getModel<T>(name: string, schema: Schema): Model<T> {
  return (models[name] as Model<T> | undefined) ?? model<T>(name, schema);
}

export const ProductModel = getModel<Product>("Product", productSchema);
export const OrderModel = getModel<Order>("Order", orderSchema);
export const AdminModel = getModel<Admin>("Admin", adminSchema);
export const SettingsModel = getModel<Settings>("Settings", settingsSchema);
export const NewsletterSubscriberModel = getModel("NewsletterSubscriber", newsletterSchema);
