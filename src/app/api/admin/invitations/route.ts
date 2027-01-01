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
    demoLabel: z.string().nullable().optional(),
    eventTitle: z.string().min(1),
    eventTitleSi: z.string().nullable().optional(),
    personName: z.string().min(1),
    personNameSi: z.string().nullable().optional(),
    partnerName: z.string().nullable().optional(),
    partnerNameSi: z.string().nullable().optional(),
    ageOrMilestone: z.string().nullable().optional(),
    eventDate: z.string().min(1),
    eventTime: z.string().min(1),
    eventTimezone: z.string().nullable().optional(),
    venueName: z.string().min(1),
    venueAddress: z.string().nullable().optional(),
    ceremonyDetails: z.string().nullable().optional(),
    receptionDetails: z.string().nullable().optional(),
    googleMapsUrl: z.string().nullable().optional(),
    message: z.string().min(1),
    messageSi: z.string().nullable().optional(),
    dressCode: z.string().nullable().optional(),
    palette: z.object({
      primary: z.string(),
      accent: z.string(),
      background: z.string(),
      text: z.string(),
    }),
    animationsEnabled: z.boolean(),
    entranceStyle: z.enum(["kandyan-walk", "wax-envelope", "royal-bespoke"]).nullable().optional(),
    designSlug: z.string().nullable().optional(),
    countdownEnabled: z.boolean(),
    rsvpEnabled: z.boolean(),
    musicTrack: z.enum([
      "champagne-waltz",
      "ivory-serenade",
      "candlelight-nocturne",
      "starlight-lullaby",
      "none",
    ]),
    musicUrl: z.string().nullable().optional(),
    photos: z.array(z.string()),
    closingNote: z.string().nullable().optional(),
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
      demoLabel: parsed.data.config.demoLabel
        ? sanitizeText(parsed.data.config.demoLabel, 80)
        : undefined,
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
      ageOrMilestone: parsed.data.config.ageOrMilestone
        ? sanitizeText(parsed.data.config.ageOrMilestone, 80)
        : undefined,
      eventTimezone: parsed.data.config.eventTimezone
        ? sanitizeText(parsed.data.config.eventTimezone, 80)
        : undefined,
      venueName: sanitizeText(parsed.data.config.venueName, 200),
      venueAddress: parsed.data.config.venueAddress
        ? sanitizeText(parsed.data.config.venueAddress, 300)
        : undefined,
      ceremonyDetails: parsed.data.config.ceremonyDetails
        ? sanitizeText(parsed.data.config.ceremonyDetails, 600)
        : undefined,
      receptionDetails: parsed.data.config.receptionDetails
        ? sanitizeText(parsed.data.config.receptionDetails, 600)
        : undefined,
      dressCode: parsed.data.config.dressCode
        ? sanitizeText(parsed.data.config.dressCode, 160)
        : undefined,
      closingNote: parsed.data.config.closingNote
        ? sanitizeText(parsed.data.config.closingNote, 400)
        : undefined,
      entranceStyle: parsed.data.config.entranceStyle || undefined,
      designSlug: parsed.data.config.designSlug
        ? sanitizeText(parsed.data.config.designSlug, 80)
        : undefined,
      musicUrl: parsed.data.config.musicUrl
        ? sanitizeSafeUrl(parsed.data.config.musicUrl) || undefined
        : undefined,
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
