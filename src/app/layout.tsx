import type { Metadata, Viewport } from "next";
import { Fraunces, Poppins } from "next/font/google";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import { SITE } from "@/lib/shared";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const DESCRIPTION =
  "Tipicos Alexa: ropa típica guatemalteca, huipiles, trajes típicos, cortes, perfumes, oro de 14K y brazaletes de piedras. Artesanía auténtica hecha a mano en Guatemala con envíos a todo USA.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Típicos Alexa | Tipicos Alexa Guatemala Clothing USA",
    template: "%s | Típicos Alexa",
  },
  description: DESCRIPTION,
  applicationName: "Típicos Alexa",
  keywords: [
    "Tipicos Alexa",
    "Tipicos Alexa Guatemala Clothing USA",
    "ropa típica guatemalteca",
    "huipiles guatemaltecos",
    "trajes típicos Guatemala",
    "Guatemalan clothing USA",
    "oro de 14K",
    "brazaletes de piedras",
    "perfumes guatemaltecos",
    "artesanía de Guatemala",
  ],
  authors: [{ name: "Típicos Alexa" }],
  openGraph: {
    type: "website",
    siteName: "Típicos Alexa",
    title: "Típicos Alexa | Auténtica Ropa Típica de Guatemala",
    description: DESCRIPTION,
    locale: "es_US",
    alternateLocale: ["en_US"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Típicos Alexa | Guatemalan Traditional Clothing",
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#C8104D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: "Típicos Alexa",
    url: SITE.url,
    description: DESCRIPTION,
    areaServed: "US",
    sameAs: [SITE.facebookUrl],
  };

  return (
    <html lang="es" className={`${fraunces.variable} ${poppins.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-ivory font-sans text-ink antialiased">
        <Providers>{children}</Providers>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
