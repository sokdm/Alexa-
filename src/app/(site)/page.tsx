import type { Metadata } from "next";
import { listProducts } from "@/lib/data";
import { Hero } from "@/components/home/hero";
import {
  BestSellers,
  CategoriesGrid,
  CollectionHighlight,
  FacebookSection,
  FeaturedCarousel,
  NewsletterSection,
  StorySection,
  Testimonials,
  WhyUs,
} from "@/components/home/sections";
import { Marquee } from "@/components/ui";
import { MEDIA } from "@/lib/shared";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Típicos Alexa | Tipicos Alexa Guatemala Clothing USA" },
  description:
    "Auténtica ropa típica de Guatemala hecha a mano: huipiles, trajes completos, cortes, perfumes, oro de 14K y brazaletes de piedras con envíos a todo USA.",
};

export default async function HomePage() {
  const products = await listProducts();
  const featured = products.filter((product) => product.featured);
  const carousel = (featured.length > 0 ? featured : products).slice(0, 10);
  const newest = products.slice(0, 4);
  const inCategory = (slug: string) => products.filter((product) => product.category === slug);

  return (
    <>
      <Hero />
      <Marquee />
      <CategoriesGrid />
      <FeaturedCarousel products={carousel} />
      <BestSellers products={newest} />
      <StorySection />
      <WhyUs />
      <CollectionHighlight
        variant="gold"
        image={MEDIA.gold}
        products={inCategory("oro-14k")}
        href="/shop?category=oro-14k"
      />
      <CollectionHighlight
        variant="perfume"
        image={MEDIA.perfume}
        products={inCategory("perfumes")}
        href="/shop?category=perfumes"
        reverse
      />
      <CollectionHighlight
        variant="bracelets"
        image={MEDIA.bracelets}
        products={inCategory("brazaletes-piedras")}
        href="/shop?category=brazaletes-piedras"
      />
      <Testimonials />
      <FacebookSection />
      <NewsletterSection />
    </>
  );
}
