import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { hashPassword, mutateLocalDb } from "@/lib/db/local-store";

const ResetSchema = z.object({
  token: z.string().optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return NextResponse.json({ error: "Auth unavailable" }, { status: 500 });
      const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (!parsed.data.token) {
      return NextResponse.json({ error: "Reset token is required." }, { status: 400 });
    }

    const updated = await mutateLocalDb((db) => {
      const idx = db.resetTokens.findIndex((t) => t.token === parsed.data.token);
      if (idx === -1) return { ok: false as const, error: "Invalid or expired reset token." };
      const entry = db.resetTokens[idx];
      db.resetTokens.splice(idx, 1);
      if (new Date(entry.expiresAt).getTime() < Date.now()) {
        return { ok: false as const, error: "Reset token has expired." };
      }
      const cred = db.credentials.find((c) => c.id === entry.userId);
      if (!cred) return { ok: false as const, error: "Account not found." };
      cred.passwordHash = hashPassword(parsed.data.password);
      return { ok: true as const };
    });

    if (!updated.ok) {
      return NextResponse.json({ error: updated.error }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to reset password." }, { status: 500 });
  }
}
