import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { mutateLocalDb } from "@/lib/db/local-store";
import { checkRateLimit, getClientIdentifier } from "@/lib/security/rate-limit";

const ForgotSchema = z.object({
  email: z.string().email(),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(`forgot:${getClientIdentifier(request)}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Please wait before trying again." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = ForgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${appUrl}/auth/reset-password`,
        });
      }
      return NextResponse.json({
        ok: true,
        message: "If an account exists for that email, a password reset link has been sent.",
      });
    }

    const tokenResult = await mutateLocalDb((db) => {
      const cred = db.credentials.find((c) => c.email.toLowerCase() === email);
      if (!cred) return null;
      const token = crypto.randomBytes(24).toString("hex");
      db.resetTokens.push({
        token,
        userId: cred.id,
        expiresAt: new Date(Date.now() + 1000 * 60 * 30).toISOString(),
      });
      return token;
    });

    return NextResponse.json({
      ok: true,
      message: "If an account exists for that email, reset instructions are ready.",
      // Only surfaced in non-production local mode when email SMTP is not configured
      localResetPath:
        process.env.NODE_ENV !== "production" && tokenResult
          ? `/auth/reset-password?token=${tokenResult}`
          : undefined,
    });
  } catch {
    return NextResponse.json({ error: "Unable to process password reset." }, { status: 500 });
  }
}
