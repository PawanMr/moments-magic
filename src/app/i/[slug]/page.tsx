import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getInvitationBySlug } from "@/lib/db/repository";
import { getCurrentSession } from "@/lib/auth/session";
import { getSignatureTheme } from "@/lib/templates/signature-themes";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await getInvitationBySlug(slug);
  if (!invitation) {
    return { title: "Invitation Not Found" };
  }
  const title = invitation.title;
  const desc = invitation.config.message || "You are invited to an interactive celebration.";
  const cover = invitation.config.photos?.[0] || "/images/hero-celebration.svg";

  return {
    title,
    description: desc,
    alternates: {
      canonical: `/i/${slug}`,
    },
    robots: invitation.is_demo
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      title,
      description: desc,
      type: "website",
      images: [cover],
    },
  };
}

export default async function PublicInvitationPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string; style?: string; design?: string }>;
}) {
  const { slug } = await params;
  const { preview, style, design } = await searchParams;

  let invitation = await getInvitationBySlug(slug, false);
  if (!invitation && preview === "1") {
    const session = await getCurrentSession();
    if (session?.role === "admin") {
      invitation = await getInvitationBySlug(slug, true);
    }
  }

  if (!invitation) {
    notFound();
  }

  // Allow design/style preview overrides strictly on public demo invitations
  const sigTheme = invitation.is_demo && invitation.template_type === "wedding" ? getSignatureTheme(design) : null;
  const displayInvitation = sigTheme
    ? {
        ...invitation,
        config: {
          ...invitation.config,
          designSlug: sigTheme.slug,
          entranceStyle:
            style === "royal-bespoke" || style === "kandyan-walk" || style === "wax-envelope"
              ? (style as "kandyan-walk" | "wax-envelope" | "royal-bespoke")
              : sigTheme.entranceStyle,
          palette: {
            primary: sigTheme.primary,
            accent: sigTheme.accent,
            background: sigTheme.bg,
            text: sigTheme.text,
          },
        },
      }
    : invitation.is_demo &&
        invitation.template_type === "wedding" &&
        (style === "royal-bespoke" || style === "kandyan-walk" || style === "wax-envelope")
      ? {
          ...invitation,
          config: {
            ...invitation.config,
            entranceStyle: style as "kandyan-walk" | "wax-envelope" | "royal-bespoke",
          },
        }
      : invitation;

  return <InvitationExperience invitation={displayInvitation} />;
}
