import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession, signOrderAccessToken } from "@/lib/auth/session";
import { createOrder } from "@/lib/db/repository";
import { dispatchNotification } from "@/lib/notifications/service";
import { checkRateLimit, getClientIdentifier } from "@/lib/security/rate-limit";
import { sanitizeImageUrl, sanitizeSafeUrl, sanitizeText } from "@/lib/security/sanitize";

const OrderSchema = z.object({
  customerName: z.string().min(2, "Customer name is required"),
  customerEmail: z.string().email("Valid email address is required"),
  contactNumber: z.string().min(6, "Contact number is required"),
  country: z.string().min(2, "Country is required"),
  preferredLanguage: z.enum(["en", "si"]),
  eventType: z.string().min(2),
  templateId: z.string().nullable().optional(),
  packageId: z.string().nullable().optional(),
  eventPersonName: z.string().min(2, "Event person name is required"),
  partnerName: z.string().optional().nullable(),
  eventDate: z.string().min(4, "Event date is required"),
  eventTime: z.string().min(2, "Event time is required"),
  eventVenue: z.string().min(2, "Venue is required"),
  googleMapsUrl: z.string().optional().nullable(),
  invitationMessage: z.string().min(5, "Invitation message is required"),
  preferredColors: z.string().optional().nullable(),
  additionalInstructions: z.string().optional().nullable(),
  currency: z.enum(["LKR", "USD"]).default("LKR"),
  uploads: z
    .array(
      z.object({
        fileName: z.string(),
        fileUrl: z.string(),
        storagePath: z.string(),
        mimeType: z.string(),
        fileSize: z.number(),
      })
    )
    .optional(),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(`order:${getClientIdentifier(request)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many order submissions. Please try again in a minute." },
      { status: 429 }
    );
  }

  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { error: "Please sign in to submit an order." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = OrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check all required order fields." },
        { status: 400 }
      );
    }

    const d = parsed.data;

    const safeUploads = (d.uploads || [])
      .map((u) => {
        const safeUrl = sanitizeImageUrl(u.fileUrl);
        if (!safeUrl) return null;
        return {
          fileName: sanitizeText(u.fileName, 160),
          fileUrl: safeUrl,
          storagePath: sanitizeText(u.storagePath, 240),
          mimeType: sanitizeText(u.mimeType, 40),
          fileSize: Math.max(0, Math.min(Number(u.fileSize) || 0, 5 * 1024 * 1024)),
        };
      })
      .filter((u): u is NonNullable<typeof u> => u !== null);

    const order = await createOrder({
      profileId: session?.userId || null,
      customerName: sanitizeText(d.customerName, 120),
      customerEmail: d.customerEmail.trim().toLowerCase(),
      contactNumber: sanitizeText(d.contactNumber, 40),
      country: sanitizeText(d.country, 80),
      preferredLanguage: d.preferredLanguage,
      eventType: sanitizeText(d.eventType, 60),
      templateId: d.templateId || null,
      packageId: d.packageId || null,
      eventPersonName: sanitizeText(d.eventPersonName, 120),
      partnerName: d.partnerName ? sanitizeText(d.partnerName, 120) : null,
      eventDate: sanitizeText(d.eventDate, 30),
      eventTime: sanitizeText(d.eventTime, 30),
      eventVenue: sanitizeText(d.eventVenue, 240),
      googleMapsUrl: sanitizeSafeUrl(d.googleMapsUrl),
      invitationMessage: sanitizeText(d.invitationMessage, 2000),
      preferredColors: d.preferredColors ? sanitizeText(d.preferredColors, 120) : null,
      additionalInstructions: d.additionalInstructions
        ? sanitizeText(d.additionalInstructions, 1200)
        : null,
      currency: d.currency,
      uploads: safeUploads,
    });

    const orderToken = signOrderAccessToken(order.id);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    void dispatchNotification({
      recipientRole: "customer",
      recipientId: order.profile_id,
      recipientEmail: order.customer_email,
      recipientName: order.customer_name,
      language: order.preferred_language,
      type: "order_confirmation",
      dedupeKey: `order-conf-${order.id}`,
      titleEn: `Order Confirmed (${order.order_number})`,
      titleSi: `ඇණවුම තහවුරු විය (${order.order_number})`,
      bodyEn: `We received your ${order.event_type} invitation order for ${order.event_person_name}.`,
      bodySi: `ඔබගේ ${order.event_person_name} වෙනුවෙන් ${order.event_type} ඇණවුම අප වෙත ලැබුණි.`,
      emailEvent: {
        eventType: "order_confirmation",
        orderNumber: order.order_number,
        eventTitle: order.event_person_name,
        statusLabel: order.status,
        amountLabel: `${order.currency} ${Number(order.total_amount).toLocaleString("en-US")}`,
        actionUrl: `${appUrl}/order/confirmation?order=${encodeURIComponent(order.order_number)}&id=${encodeURIComponent(order.id)}&token=${encodeURIComponent(orderToken)}`,
      },
    });

    return NextResponse.json({ order, orderToken }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to submit order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
