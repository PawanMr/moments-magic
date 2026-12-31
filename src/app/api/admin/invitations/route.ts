import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { getOrderById, saveInvitation } from "@/lib/db/repository";
import { dispatchNotification } from "@/lib/notifications/service";
import { sanitizeImageUrl, sanitizeSafeUrl, sanitizeText } from "@/lib/security/sanitize";

const InvitationSaveSchema = z.object({
  id: z.string().optional(),
  order_id: z.string().nullable().optional(),
  template_id: z.string().nullable().optional(),
  customer_id: z.string().nullable().optional(),
  slug: z.string().min(2, "Slug is required"),
  title: z.string().min(2, "Title is required"),
  template_type: z.enum([
    "birthday",
    "wedding",
    "anniversary",
    "baby-shower",
    "graduation",
    "engagement",
    "greeting-card",
  ]),
  language: z.enum(["en", "si"]),
  status: z.enum(["draft", "published", "unpublished"]),
  config: z.object({
    eventTitle: z.string().min(1),
    eventTitleSi: z.string().optional(),
    personName: z.string().min(1),
    personNameSi: z.string().optional(),
    partnerName: z.string().optional(),
    partnerNameSi: z.string().optional(),
    ageOrMilestone: z.string().optional(),
    eventDate: z.string().min(1),
    eventTime: z.string().min(1),
    venueName: z.string().min(1),
    venueAddress: z.string().optional(),
    ceremonyDetails: z.string().optional(),
    receptionDetails: z.string().optional(),
    googleMapsUrl: z.string().optional(),
    message: z.string().min(1),
    messageSi: z.string().optional(),
    dressCode: z.string().optional(),
    palette: z.object({
      primary: z.string(),
      accent: z.string(),
      background: z.string(),
      text: z.string(),
    }),
    animationsEnabled: z.boolean(),
    entranceStyle: z.enum(["kandyan-walk", "wax-envelope", "royal-bespoke"]).optional(),
    countdownEnabled: z.boolean(),
    rsvpEnabled: z.boolean(),
    musicTrack: z.enum([
      "champagne-waltz",
      "ivory-serenade",
      "candlelight-nocturne",
      "starlight-lullaby",
      "none",
    ]),
    photos: z.array(z.string()),
    closingNote: z.string().optional(),
  }),
});

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = InvitationSaveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid invitation configuration" },
        { status: 400 }
      );
    }

    const cleanConfig = {
      ...parsed.data.config,
      eventTitle: sanitizeText(parsed.data.config.eventTitle, 160),
      eventTitleSi: parsed.data.config.eventTitleSi
        ? sanitizeText(parsed.data.config.eventTitleSi, 160)
        : undefined,
      personName: sanitizeText(parsed.data.config.personName, 120),
      personNameSi: parsed.data.config.personNameSi
        ? sanitizeText(parsed.data.config.personNameSi, 120)
        : undefined,
      partnerName: parsed.data.config.partnerName
        ? sanitizeText(parsed.data.config.partnerName, 120)
        : undefined,
      partnerNameSi: parsed.data.config.partnerNameSi
        ? sanitizeText(parsed.data.config.partnerNameSi, 120)
        : undefined,
      venueName: sanitizeText(parsed.data.config.venueName, 200),
      message: sanitizeText(parsed.data.config.message, 2000),
      messageSi: parsed.data.config.messageSi
        ? sanitizeText(parsed.data.config.messageSi, 2000)
        : undefined,
      googleMapsUrl: sanitizeSafeUrl(parsed.data.config.googleMapsUrl) || "",
      photos: parsed.data.config.photos
        .map((url) => sanitizeImageUrl(url))
        .filter((u): u is string => u !== null),
    };

    const invitation = await saveInvitation({
      ...parsed.data,
      title: sanitizeText(parsed.data.title, 180),
      config: cleanConfig,
    });

    if (invitation.status === "published" && invitation.order_id) {
      const order = await getOrderById(invitation.order_id);
      if (order) {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        void dispatchNotification({
          recipientRole: "customer",
          recipientId: order.profile_id,
          recipientEmail: order.customer_email,
          recipientName: order.customer_name,
          language: order.preferred_language,
          type: "invitation_delivered",
          dedupeKey: `inv-live-${invitation.id}-${invitation.slug}`,
          titleEn: "Your Interactive Invitation Is Live!",
          titleSi: "ඔබගේ සජීවී ආරාධනාව සූදානම්!",
          bodyEn: `Open & share your invitation at /i/${invitation.slug}`,
          bodySi: `ඔබගේ ආරාධනාව /i/${invitation.slug} හි විවෘත කර බෙදාගන්න.`,
          emailEvent: {
            eventType: "invitation_delivered",
            orderNumber: order.order_number,
            eventTitle: invitation.title,
            statusLabel: "Published & Live",
            actionUrl: `${appUrl}/i/${invitation.slug}`,
          },
        });
      }
    }

    return NextResponse.json({ invitation }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const msg = err instanceof Error ? err.message : "Unable to save invitation";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
