import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const createGuestSchema = z.object({
  full_name: z.string().trim().min(1, "Guest name is required").max(120),
  category: z.enum(["Family", "Friends", "VIP", "Colleagues", "Other"]).default("Family"),
  phone: z.string().trim().max(40).optional().nullable(),
  table_assignment: z.string().trim().max(40).optional().nullable(),
  invitation_id: z.string().uuid().optional().nullable(),
  notes: z.string().trim().max(300).optional().nullable(),
});

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  const { data, error } = await supabase
    .from("guest_records")
    .select("*")
    .eq("owner_profile_id", session.userId)
    .order("created_at", { ascending: false });

  if (error) {
    // Gracefully report when migration 0003 has not been executed yet
    if (error.code === "42P01") {
      return NextResponse.json({ guests: [], migrationRequired: true });
    }
    return NextResponse.json({ error: "Failed to load guest list" }, { status: 500 });
  }

  return NextResponse.json({ guests: data ?? [], migrationRequired: false });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createGuestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid guest data" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  const { data, error } = await supabase
    .from("guest_records")
    .insert({
      owner_profile_id: session.userId,
      full_name: parsed.data.full_name,
      category: parsed.data.category,
      phone: parsed.data.phone || null,
      table_assignment: parsed.data.table_assignment || null,
      invitation_id: parsed.data.invitation_id || null,
      notes: parsed.data.notes || null,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "42P01") {
      return NextResponse.json(
        { error: "Please run migration 0003_guest_planning_tools.sql in Supabase first." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Could not save guest record" }, { status: 500 });
  }

  return NextResponse.json({ guest: data }, { status: 201 });
}

export async function DELETE(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Guest id is required" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  const { error } = await supabase
    .from("guest_records")
    .delete()
    .eq("id", id)
    .eq("owner_profile_id", session.userId);

  if (error) {
    return NextResponse.json({ error: "Failed to delete guest" }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
