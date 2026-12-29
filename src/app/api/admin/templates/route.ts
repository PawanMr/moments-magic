import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { upsertTemplate } from "@/lib/db/repository";
import { sanitizeImageUrl, sanitizeSlug, sanitizeText } from "@/lib/security/sanitize";

const TemplateSchema = z.object({
  category_id: z.string().min(1),
  slug: z.string().min(2),
  name_en: z.string().min(2),
  name_si: z.string().min(1),
  description_en: z.string().default(""),
  description_si: z.string().default(""),
  template_type: z.enum([
    "birthday",
    "wedding",
    "anniversary",
    "baby-shower",
    "graduation",
    "engagement",
    "greeting-card",
  ]),
  cover_image: z.string().min(1),
  animation_style: z.string().default("envelope-reveal"),
  price_lkr: z.coerce.number().min(0),
  price_usd: z.coerce.number().min(0),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = TemplateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid template data" },
        { status: 400 }
      );
    }
    const safeCover = sanitizeImageUrl(parsed.data.cover_image);
    if (!safeCover) {
      return NextResponse.json({ error: "Invalid cover image URL." }, { status: 400 });
    }
    const template = await upsertTemplate({
      ...parsed.data,
      slug: sanitizeSlug(parsed.data.slug),
      name_en: sanitizeText(parsed.data.name_en, 120),
      name_si: sanitizeText(parsed.data.name_si, 120),
      description_en: sanitizeText(parsed.data.description_en, 600),
      description_si: sanitizeText(parsed.data.description_si, 600),
      cover_image: safeCover,
    });
    return NextResponse.json({ template }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unable to create template" }, { status: 500 });
  }
}
