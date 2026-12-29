import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { createPackage } from "@/lib/db/repository";
import { sanitizeSlug, sanitizeText } from "@/lib/security/sanitize";

const PackageCreateSchema = z.object({
  slug: z.string().min(2),
  name_en: z.string().min(2),
  name_si: z.string().optional(),
  description_en: z.string().min(3),
  description_si: z.string().optional(),
  features_en: z.array(z.string()).default([]),
  features_si: z.array(z.string()).default([]),
  price_lkr: z.coerce.number().min(0),
  price_usd: z.coerce.number().min(0),
  discount_percent: z.coerce.number().min(0).max(90).default(0),
  is_popular: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = PackageCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid package payload" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const pkg = await createPackage({
      slug: sanitizeSlug(d.slug),
      name_en: sanitizeText(d.name_en, 120),
      name_si: sanitizeText(d.name_si || d.name_en, 120),
      description_en: sanitizeText(d.description_en, 400),
      description_si: sanitizeText(d.description_si || d.description_en, 400),
      features_en: d.features_en.map((f) => sanitizeText(f, 160)).filter(Boolean),
      features_si: d.features_si.map((f) => sanitizeText(f, 160)).filter(Boolean),
      price_lkr: d.price_lkr,
      price_usd: d.price_usd,
      discount_percent: d.discount_percent,
      is_popular: d.is_popular,
      is_active: d.is_active,
    });

    return NextResponse.json({ package: pkg }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const msg = err instanceof Error ? err.message : "Unable to create package";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
