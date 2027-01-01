import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import {
  getOrderById,
  listTemplates,
  saveInvitation,
} from "@/lib/db/repository";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { dispatchNotification } from "@/lib/notifications/service";
import { sanitizeSlug } from "@/lib/security/sanitize";
import type { TemplateType } from "@/types/database";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const order = await getOrderById(id);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const adminSb = createSupabaseAdminClient();
    const [templates, uploadsRes] = await Promise.all([
      listTemplates(),
      adminSb
        ? adminSb.from("order_uploads").select("file_url").eq("order_id", order.id)
        : Promise.resolve({ data: [] as { file_url: string }[] }),
    ]);
    const uploads = (uploadsRes.data || []) as { file_url: string }[];

    const tpl = templates.find((t) => t.id === order.template_id);
    const typeCandidate = (tpl?.template_type ||
      (order.event_type === "greeting-cards" ? "greeting-card" : order.event_type) ||
      "wedding") as TemplateType;

    const slug = sanitizeSlug(
      `${order.event_person_name}-${order.partner_name ? `${order.partner_name}-` : ""}${order.event_type}-${order.order_number.slice(-4)}`
    );

    const invitation = await saveInvitation({
      id: order.invitation_id || undefined,
      order_id: order.id,
      template_id: order.template_id || tpl?.id || null,
      customer_id: order.customer_id || null,
      slug,
      title: `${order.event_person_name}${order.partner_name ? ` & ${order.partner_name}` : ""} Invitation`,
      template_type: typeCandidate,
      language: order.preferred_language || "en",
      status: "published",
      config: {
        eventTitle:
          typeCandidate === "wedding"
            ? "The Wedding Celebration Of"
            : "You Are Warmly Invited",
        eventTitleSi:
          typeCandidate === "wedding" ? "මංගල ආරාධනාව" : "ඔබට සාදරයෙන් ආරාධනා",
        personName: order.event_person_name,
        partnerName: order.partner_name || undefined,
        eventDate: order.event_date,
        eventTime: order.event_time,
        venueName: order.event_venue,
        googleMapsUrl: order.google_maps_url || "",
        message: order.invitation_message,
        palette:
          tpl?.default_palette &&
          typeof tpl.default_palette === "object" &&
          "primary" in tpl.default_palette &&
          tpl.default_palette.primary
            ? tpl.default_palette
            : {
                primary: "#C6537B",
                accent: "#C6A15B",
                background: "#FFF9F8",
                text: "#30232A",
              },
        animationsEnabled: true,
        entranceStyle:
          typeCandidate === "wedding" ? "kandyan-walk" : undefined,
        countdownEnabled: true,
        rsvpEnabled: true,
        musicTrack: "ivory-serenade",
        photos:
          uploads.length > 0
            ? uploads.map((u) => u.file_url)
            : tpl?.cover_image
              ? [tpl.cover_image]
              : [],
      },
    });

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

    return NextResponse.json({ invitation });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const msg = err instanceof Error ? err.message : "Failed to publish order invitation";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
