import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getCurrentSession } from "@/lib/auth/session";
import { getSiteSettings, listCategories, listTemplates } from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GalleryBrowser } from "@/components/catalog/GalleryBrowser";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await listCategories();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return { title: "Category Not Found" };
  return {
    title: `${cat.name_en} Digital Invitations`,
    description: cat.description_en,
    openGraph: {
      title: `${cat.name_en} | Moments & Magic`,
      description: cat.description_en,
      images: [cat.cover_image],
    },
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [session, categories, allTemplates, settings] = await Promise.all([
    getCurrentSession(),
    listCategories(),
    listTemplates(),
    getSiteSettings(),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        session={session}
        announcement={
          settings.announcement_bar as { en?: string; si?: string; enabled?: boolean } | undefined
        }
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <div className="space-y-4">
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A66C72] hover:text-[#352923]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Categories</span>
          </Link>
          <div className="max-w-3xl space-y-2">
            <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold">
              {category.name_en}
            </h1>
            <p className="text-sm text-[#A66C72] font-medium">{category.name_si}</p>
            <p className="text-[#76645B]">{category.description_en}</p>
          </div>
        </div>

        <GalleryBrowser
          templates={allTemplates}
          categories={categories}
          initialCategorySlug={category.slug}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
