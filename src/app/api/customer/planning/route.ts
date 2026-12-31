import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const createItemSchema = z.object({
  item_type: z.enum(["checklist", "budget", "vendor"]),
  title: z.string().trim().min(1, "Title is required").max(160),
  category: z.string().trim().max(80).optional().nullable(),
  estimated_amount: z.coerce.number().min(0).max(999999999).default(0),
  actual_amount: z.coerce.number().min(0).max(999999999).default(0),
  vendor_contact: z.string().trim().max(120).optional().nullable(),
  due_date: z.string().trim().max(20).optional().nullable(),
  notes: z.string().trim().max(300).optional().nullable(),
});

const patchItemSchema = z.object({
  id: z.string().uuid(),
  is_completed: z.boolean().optional(),
  actual_amount: z.coerce.number().min(0).max(999999999).optional(),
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
    .from("planning_items")
    .select("*")
    .eq("owner_profile_id", session.userId)
    .order("created_at", { ascending: false });

  if (error) {
    if (error.code === "42P01") {
      return NextResponse.json({ items: [], migrationRequired: true });
    }
    return NextResponse.json({ error: "Failed to load planning tools" }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [], migrationRequired: false });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid planning item" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  const { data, error } = await supabase
    .from("planning_items")
    .insert({
      owner_profile_id: session.userId,
      item_type: parsed.data.item_type,
      title: parsed.data.title,
      category: parsed.data.category || null,
      estimated_amount: parsed.data.estimated_amount,
      actual_amount: parsed.data.actual_amount,
      vendor_contact: parsed.data.vendor_contact || null,
      due_date: parsed.data.due_date || null,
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
    return NextResponse.json({ error: "Could not save item" }, { status: 500 });
  }

  return NextResponse.json({ item: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const updateFields: Record<string, unknown> = {};
  if (typeof parsed.data.is_completed === "boolean") updateFields.is_completed = parsed.data.is_completed;
  if (typeof parsed.data.actual_amount === "number") updateFields.actual_amount = parsed.data.actual_amount;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  const { data, error } = await supabase
    .from("planning_items")
    .update(updateFields)
    .eq("id", parsed.data.id)
    .eq("owner_profile_id", session.userId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
  }

  return NextResponse.json({ item: data });
}

export async function DELETE(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Item id is required" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  const { error } = await supabase
    .from("planning_items")
    .delete()
    .eq("id", id)
    .eq("owner_profile_id", session.userId);

  if (error) {
    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
