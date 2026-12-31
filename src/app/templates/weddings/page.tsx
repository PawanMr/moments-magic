import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { WeddingLibraryClient } from "@/components/templates/WeddingLibraryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "120 Original Wedding Invitation Templates",
  description:
    "Explore 120 original Moments & Magic digital wedding invitation designs across 10 curated categories including Traditional Sri Lankan, Modern Elegant, Luxury Royal, Floral Romantic, Nikah, Catholic, Beach, and Animated Cinematic.",
};

export default async function WeddingTemplateLibraryPage() {
  const [session, settings] = await Promise.all([
    getCurrentSession(),
    getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F8]">
      <SiteHeader
        session={session}
        announcement={
          settings.announcement_bar as { en?: string; si?: string; enabled?: boolean } | undefined
        }
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs uppercase tracking-[0.25em] text-[#C6537B] font-semibold">
            Moments &amp; Magic Original Collection
          </span>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#30232A]">
            120 Wedding Invitation Designs
          </h1>
          <p className="text-[#81727A] text-base">
            Every design is crafted with its own palette, typography, ornamental frame, and opening
            experience — included inside your chosen celebration package.
          </p>
        </div>

        <WeddingLibraryClient />
      </main>
      <SiteFooter />
    </div>
  );
}
