import { getCurrentSession } from "@/lib/auth/session";
import {
  getInvitationBySlug,
  getSiteSettings,
  listCategories,
  listFaqs,
  listPackages,
  listTemplates,
} from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, categories, templates, packages, faqs, settings, demoInvitation] =
    await Promise.all([
      getCurrentSession(),
      listCategories(),
      listTemplates({ featuredOnly: true }),
      listPackages(),
      listFaqs(),
      getSiteSettings(),
      getInvitationBySlug("emma-25th-birthday"),
    ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        session={session}
        announcement={
          settings.announcement_bar as { en?: string; si?: string; enabled?: boolean } | undefined
        }
      />
      <HomeClient
        categories={categories}
        featuredTemplates={templates}
        packages={packages}
        faqs={faqs}
        demoInvitation={demoInvitation}
        heroContent={settings.hero as Record<string, string> | undefined}
        contactInfo={settings.contact as Record<string, string> | undefined}
      />
      <SiteFooter />
    </div>
  );
}
