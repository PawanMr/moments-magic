import { NextResponse } from "next/server";
import { z } from "zod";
import { registerUser } from "@/lib/auth/session";
import { checkRateLimit, getClientIdentifier } from "@/lib/security/rate-limit";
import { sanitizeText } from "@/lib/security/sanitize";

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().optional(),
  country: z.string().optional(),
  preferredLanguage: z.enum(["en", "si"]).optional(),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(`register:${getClientIdentifier(request)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration details" },
        { status: 400 }
      );
    }

    const result = await registerUser({
      email: parsed.data.email,
      password: parsed.data.password,
      fullName: sanitizeText(parsed.data.fullName, 120),
      phone: parsed.data.phone ? sanitizeText(parsed.data.phone, 40) : undefined,
      country: parsed.data.country ? sanitizeText(parsed.data.country, 80) : "Sri Lanka",
      preferredLanguage: parsed.data.preferredLanguage || "en",
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      {
        user: result.session,
        requiresEmailConfirmation: Boolean(result.requiresEmailConfirmation),
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Unable to process registration." }, { status: 500 });
  }
}
