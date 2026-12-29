import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { listAllAdminData } from "@/lib/db/repository";
import { escapeCsvCell } from "@/lib/security/sanitize";

export async function GET(request: Request) {
  try {
    await requireAdminSession();
    const { searchParams } = new URL(request.url);
    const invitationId = searchParams.get("invitationId");

    const data = await listAllAdminData();
    const invMap = new Map(data.invitations.map((i) => [i.id, i]));
    const rows = invitationId
      ? data.rsvps.filter((r) => r.invitation_id === invitationId)
      : data.rsvps;

    const header = [
      "Invitation",
      "Slug",
      "Guest Name",
      "Guest Email",
      "Attendance",
      "Attendee Count",
      "Message",
      "Submitted At",
    ].join(",");

    const csvLines = rows.map((r) => {
      const inv = invMap.get(r.invitation_id);
      return [
        escapeCsvCell(inv?.title || r.invitation_id),
        escapeCsvCell(inv?.slug || ""),
        escapeCsvCell(r.guest_name),
        escapeCsvCell(r.guest_email || ""),
        escapeCsvCell(r.attendance),
        escapeCsvCell(r.attendee_count),
        escapeCsvCell(r.message || ""),
        escapeCsvCell(r.created_at),
      ].join(",");
    });

    const csv = [header, ...csvLines].join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="moments-magic-rsvps.csv"',
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unable to export CSV" }, { status: 500 });
  }
}
