import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { getSiteSettings, listCategories, listTemplates } from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GalleryBrowser } from "@/components/catalog/GalleryBrowser";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Invitation Gallery",
  description:
    "Explore Moments & Magic animated digital invitation designs for Birthdays, Weddings, Anniversaries, Baby Showers, Graduations, and Greetings.",
};

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const [session, categories, templates, settings] = await Promise.all([
    getCurrentSession(),
    listCategories(),
    listTemplates(),
    getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        session={session}
        announcement={
          settings.announcement_bar as { en?: string; si?: string; enabled?: boolean } | undefined
        }
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs uppercase tracking-[0.25em] text-[#A66C72] font-semibold">
            Curated Collection
          </span>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold">
            Invitation Design Gallery
          </h1>
          <p className="text-[#76645B] text-base">
            Every design features interactive animations, bilingual English &amp; Sinhala support,
            live countdowns, music controls, and guest RSVP tracking.
          </p>
        </div>

        <GalleryBrowser
          templates={templates}
          categories={categories}
          initialCategorySlug={params.category || "all"}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
