import crypto from "crypto";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { mutateLocalDb, readLocalDb } from "@/lib/db/local-store";
import {
  sendBrandedEmail,
  type CustomerEmailEventType,
} from "@/lib/notifications/email";
import type { Language, Notification } from "@/types/database";

interface DispatchNotificationInput {
  recipientRole: "admin" | "customer";
  recipientId?: string | null;
  recipientEmail?: string | null;
  recipientName?: string | null;
  language?: Language;
  type: string;
  referenceId?: string | null;
  dedupeKey?: string;
  titleEn: string;
  titleSi: string;
  bodyEn: string;
  bodySi: string;
  emailEvent?: {
    eventType: CustomerEmailEventType;
    orderNumber?: string;
    eventTitle?: string;
    statusLabel?: string;
    amountLabel?: string;
    transactionReference?: string;
    note?: string;
    actionUrl?: string;
    actionLabel?: string;
  };
}

export async function dispatchNotification(
  input: DispatchNotificationInput
): Promise<Notification | null> {
  const now = new Date().toISOString();
  const refId = input.dedupeKey || input.referenceId || null;

  // Send branded email if configured & recipient email is provided
  let emailNoteSuffix = "";
  if (input.emailEvent && input.recipientEmail) {
    const emailRes = await sendBrandedEmail({
      eventType: input.emailEvent.eventType,
      recipientEmail: input.recipientEmail,
      recipientName: input.recipientName || "Valued Guest",
      language: input.language || "en",
      orderNumber: input.emailEvent.orderNumber,
      eventTitle: input.emailEvent.eventTitle,
      statusLabel: input.emailEvent.statusLabel,
      amountLabel: input.emailEvent.amountLabel,
      transactionReference: input.emailEvent.transactionReference,
      note: input.emailEvent.note,
      actionUrl: input.emailEvent.actionUrl,
      actionLabel: input.emailEvent.actionLabel,
    });
    if (emailRes.status === "sent") {
      emailNoteSuffix = " [Email sent]";
    }
  }

  if (isSupabaseConfigured()) {
    const supabase = createSupabaseAdminClient();
    if (!supabase) return null;

    // Duplicate prevention: avoid inserting identical unread/recent notification for same type + ref + recipient
    if (refId) {
      let query = supabase
        .from("notifications")
        .select("id")
        .eq("recipient_role", input.recipientRole)
        .eq("type", input.type)
        .eq("reference_id", refId);
      if (input.recipientId) {
        query = query.eq("recipient_id", input.recipientId);
      }
      const { data: existing } = await query.limit(1);
      if (existing && existing.length > 0) {
        return null;
      }
    }

    const { data } = await supabase
      .from("notifications")
      .insert({
        recipient_role: input.recipientRole,
        recipient_id: input.recipientId || null,
        title_en: input.titleEn,
        title_si: input.titleSi,
        body_en: `${input.bodyEn}${emailNoteSuffix}`,
        body_si: input.bodySi,
        type: input.type,
        reference_id: refId,
        is_read: false,
        created_at: now,
      })
      .select("*")
      .single();

    return (data as Notification) || null;
  }

  return mutateLocalDb((db) => {
    if (refId) {
      const duplicate = db.notifications.find(
        (n) =>
          n.recipient_role === input.recipientRole &&
          n.type === input.type &&
          n.reference_id === refId &&
          (n.recipient_id || null) === (input.recipientId || null)
      );
      if (duplicate) return null;
    }

    const notification: Notification = {
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      recipient_role: input.recipientRole,
      recipient_id: input.recipientId || null,
      title_en: input.titleEn,
      title_si: input.titleSi,
      body_en: `${input.bodyEn}${emailNoteSuffix}`,
      body_si: input.bodySi,
      type: input.type,
      reference_id: refId,
      is_read: false,
      created_at: now,
    };
    db.notifications.unshift(notification);
    return notification;
  });
}

export async function listCustomerNotifications(
  profileId: string
): Promise<Notification[]> {
  if (isSupabaseConfigured()) {
    const supabase = createSupabaseAdminClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("recipient_role", "customer")
      .eq("recipient_id", profileId)
      .order("created_at", { ascending: false })
      .limit(50);
    return (data || []) as Notification[];
  }

  const db = readLocalDb();
  return db.notifications
    .filter((n) => n.recipient_role === "customer" && n.recipient_id === profileId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 50);
}

export async function markCustomerNotificationsRead(
  profileId: string,
  notificationId?: string
): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = createSupabaseAdminClient();
    if (!supabase) return;
    let query = supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("recipient_role", "customer")
      .eq("recipient_id", profileId);
    if (notificationId) {
      query = query.eq("id", notificationId);
    }
    await query;
    return;
  }

  mutateLocalDb((db) => {
    for (const n of db.notifications) {
      if (
        n.recipient_role === "customer" &&
        n.recipient_id === profileId &&
        (!notificationId || n.id === notificationId)
      ) {
        n.is_read = true;
      }
    }
  });
}
