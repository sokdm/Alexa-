import type { Metadata } from "next";
import { listProducts, parseProductQuery } from "@/lib/data";
import { ShopView } from "@/components/shop-filters";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tienda · Shop",
  description:
    "Explora huipiles, trajes típicos, cortes, perfumes, oro de 14K, brazaletes de piedras y arte de Guatemala. Envíos a todo USA.",
  keywords: ["tienda ropa típica guatemalteca", "Guatemalan clothing shop USA", "huipiles", "oro 14k Guatemala"],
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = parseProductQuery(params);
  const products = await listProducts(query);

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 md:px-8 md:pt-16">
      <ShopView products={products} query={query} />
    </div>
  );
}
