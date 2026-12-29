import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { markAdminNotificationsRead } from "@/lib/db/repository";

export async function POST() {
  try {
    await requireAdminSession();
    await markAdminNotificationsRead();
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unable to update notifications" }, { status: 500 });
  }
}
