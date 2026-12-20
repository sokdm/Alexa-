import type { ReactNode } from "react";
import { getSettings } from "@/lib/data";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter, WhatsAppFloat } from "@/components/site-footer";
import { CartDrawer } from "@/components/cart-drawer";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <SiteHeader announcementEs={settings.announcementEs} announcementEn={settings.announcementEn} />
      <main id="main" className="min-h-[60vh] overflow-x-hidden">
        {children}
      </main>
      <SiteFooter whatsappNumber={settings.whatsappNumber} />
      <WhatsAppFloat whatsappNumber={settings.whatsappNumber} />
      <CartDrawer />
    </>
  );
}
