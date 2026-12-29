import { NextResponse } from "next/server";
import { z } from "zod";
import { createRsvp } from "@/lib/db/repository";
import { checkRateLimit, getClientIdentifier } from "@/lib/security/rate-limit";
import { sanitizeText } from "@/lib/security/sanitize";

const RsvpSchema = z.object({
  invitationId: z.string().min(1),
  guestName: z.string().min(2, "Guest name is required"),
  guestEmail: z.string().email().optional().or(z.literal("")),
  attendance: z.enum(["yes", "no", "maybe"]),
  attendeeCount: z.coerce.number().int().min(1).max(20).default(1),
  message: z.string().optional(),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(`rsvp:${getClientIdentifier(request)}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many RSVP requests. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = RsvpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid RSVP details" },
        { status: 400 }
      );
    }

    const rsvp = await createRsvp({
      invitationId: parsed.data.invitationId,
      guestName: sanitizeText(parsed.data.guestName, 120),
      guestEmail: parsed.data.guestEmail ? parsed.data.guestEmail.trim().toLowerCase() : null,
      attendance: parsed.data.attendance,
      attendeeCount: parsed.data.attendance === "no" ? 1 : parsed.data.attendeeCount,
      message: parsed.data.message ? sanitizeText(parsed.data.message, 600) : null,
    });

    return NextResponse.json({ rsvp }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to record RSVP";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
