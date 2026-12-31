import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { getSiteSettings, listPackages } from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PricingTiersSection } from "@/components/home/PricingTiersSection";
import { PricingComparisonSection } from "@/components/home/PricingComparisonSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing & Packages",
  description:
    "Simple one-time pricing for Moments & Magic interactive digital invitations. Compare printed card costs with our digital invitation packages.",
};

export default async function PricingPage() {
  const [session, packages, settings] = await Promise.all([
    getCurrentSession(),
    listPackages(),
    getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F1F3]">
      <SiteHeader
        session={session}
        announcement={
          settings.announcement_bar as { en?: string; si?: string; enabled?: boolean } | undefined
        }
      />
      <main className="flex-1">
        <PricingTiersSection packages={packages} />
        <PricingComparisonSection packages={packages} />
      </main>
      <SiteFooter />
    </div>
  );
}
