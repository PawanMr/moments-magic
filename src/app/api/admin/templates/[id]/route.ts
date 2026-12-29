import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { deleteTemplate, upsertTemplate } from "@/lib/db/repository";
import { sanitizeImageUrl, sanitizeSlug, sanitizeText } from "@/lib/security/sanitize";

const TemplatePatchSchema = z.object({
  category_id: z.string().min(1).optional(),
  slug: z.string().min(2).optional(),
  name_en: z.string().min(2).optional(),
  name_si: z.string().min(1).optional(),
  description_en: z.string().optional(),
  description_si: z.string().optional(),
  template_type: z
    .enum([
      "birthday",
      "wedding",
      "anniversary",
      "baby-shower",
      "graduation",
      "engagement",
      "greeting-card",
    ])
    .optional(),
  cover_image: z.string().min(1).optional(),
  animation_style: z.string().min(1).optional(),
  price_lkr: z.coerce.number().min(0).optional(),
  price_usd: z.coerce.number().min(0).optional(),
  is_featured: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const body = await request.json();
    const parsed = TemplatePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid template update" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const patch: Record<string, unknown> = { id };
    if (data.category_id !== undefined) patch.category_id = data.category_id;
    if (data.slug !== undefined) patch.slug = sanitizeSlug(data.slug);
    if (data.name_en !== undefined) patch.name_en = sanitizeText(data.name_en, 120);
    if (data.name_si !== undefined) patch.name_si = sanitizeText(data.name_si, 120);
    if (data.description_en !== undefined) patch.description_en = sanitizeText(data.description_en, 600);
    if (data.description_si !== undefined) patch.description_si = sanitizeText(data.description_si, 600);
    if (data.template_type !== undefined) patch.template_type = data.template_type;
    if (data.cover_image !== undefined) {
      const safe = sanitizeImageUrl(data.cover_image);
      if (!safe) {
        return NextResponse.json({ error: "Invalid cover image URL." }, { status: 400 });
      }
      patch.cover_image = safe;
    }
    if (data.animation_style !== undefined) patch.animation_style = sanitizeText(data.animation_style, 60);
    if (data.price_lkr !== undefined) patch.price_lkr = data.price_lkr;
    if (data.price_usd !== undefined) patch.price_usd = data.price_usd;
    if (data.is_featured !== undefined) patch.is_featured = data.is_featured;
    if (data.is_active !== undefined) patch.is_active = data.is_active;

    const template = await upsertTemplate(patch as Parameters<typeof upsertTemplate>[0]);
    return NextResponse.json({ template });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unable to update template" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await params;
    await deleteTemplate(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unable to delete template" }, { status: 500 });
  }
}
