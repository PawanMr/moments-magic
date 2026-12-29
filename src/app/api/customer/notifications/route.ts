import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedSession } from "@/lib/auth/session";
import {
  listCustomerNotifications,
  markCustomerNotificationsRead,
} from "@/lib/notifications/service";

const MarkReadSchema = z.object({
  notificationId: z.string().optional(),
});

export async function GET() {
  try {
    const session = await requireAuthenticatedSession();
    const notifications = await listCustomerNotifications(session.userId);
    return NextResponse.json({ notifications });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    return NextResponse.json({ error: "Unable to load notifications" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuthenticatedSession();
    const body = await request.json().catch(() => ({}));
    const parsed = MarkReadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    await markCustomerNotificationsRead(session.userId, parsed.data.notificationId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    return NextResponse.json({ error: "Unable to update notifications" }, { status: 500 });
  }
}
