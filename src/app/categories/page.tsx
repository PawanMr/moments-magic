import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getCurrentSession } from "@/lib/auth/session";
import { getSiteSettings, listCategories, listTemplates } from "@/lib/db/repository";
import { getLuxuryCategoryCover } from "@/lib/media/category-covers";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Invitation Categories",
  description:
    "Browse celebration invitation categories: Birthday, Wedding, Anniversary, Baby Shower, Graduation, Engagement, and Greeting Cards.",
};

export default async function CategoriesPage() {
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
            Celebration Categories
          </span>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold">
            Crafted for Every Milestone
          </h1>
          <p className="text-[#76645B]">
            Select an occasion to explore tailored animated templates and live interactive demos.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => {
            const count = templates.filter((t) => t.category_id === cat.id).length;
            return (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group luxury-card rounded-3xl overflow-hidden flex flex-col hover:-translate-y-1 transition-all"
              >
                <div className="aspect-[16/10] bg-[#F6EDE5] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getLuxuryCategoryCover(cat.slug, cat.cover_image)}
                    alt={cat.name_en}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-serif-luxury text-2xl font-semibold group-hover:text-[#A66C72] transition-colors">
                        {cat.name_en}
                      </h2>
                      <span className="text-xs rounded-full bg-[#F6EDE5] px-2.5 py-1 text-[#A66C72] font-medium">
                        {count} designs
                      </span>
                    </div>
                    <p className="text-sm text-[#76645B]">{cat.description_en}</p>
                    <p className="text-xs text-[#A66C72]">{cat.name_si}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#352923]">
                    Explore {cat.name_en} <ArrowRight className="w-3.5 h-3.5 text-[#C5A46D]" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
