import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedSession } from "@/lib/auth/session";
import { updateCustomerProfile } from "@/lib/db/repository";
import { sanitizeText } from "@/lib/security/sanitize";

const ProfileSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().optional().nullable(),
  country: z.string().min(2),
  preferredLanguage: z.enum(["en", "si"]),
});

export async function PATCH(request: Request) {
  try {
    const session = await requireAuthenticatedSession();
    const body = await request.json();
    const parsed = ProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile details" },
        { status: 400 }
      );
    }

    const updated = await updateCustomerProfile(session.userId, {
      full_name: sanitizeText(parsed.data.fullName, 120),
      phone: parsed.data.phone ? sanitizeText(parsed.data.phone, 40) : null,
      country: sanitizeText(parsed.data.country, 80),
      preferred_language: parsed.data.preferredLanguage,
    });

    return NextResponse.json({ profile: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    return NextResponse.json({ error: "Unable to update profile" }, { status: 500 });
  }
}
