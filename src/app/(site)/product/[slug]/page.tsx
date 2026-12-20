import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getSettings, listProducts } from "@/lib/data";
import { ProductDetail } from "@/components/product-detail";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.active) {
    return { title: "Producto · Product" };
  }
  const image = product.images[0]?.url;
  return {
    title: `${product.nameEn} · ${product.nameEs}`,
    description: (product.descriptionEs || product.descriptionEn).slice(0, 160),
    openGraph: {
      title: product.nameEs,
      description: (product.descriptionEs || product.descriptionEn).slice(0, 160),
      images: image ? [image] : [],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.active) notFound();

  const [all, settings] = await Promise.all([listProducts(), getSettings()]);
  const related = all
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4);

  return <ProductDetail product={product} related={related} whatsappNumber={settings.whatsappNumber} />;
}
