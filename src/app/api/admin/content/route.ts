import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { deleteFaq, updateSiteSetting, upsertFaq } from "@/lib/db/repository";
import { sanitizeText } from "@/lib/security/sanitize";

const SettingSchema = z.object({
  type: z.literal("setting"),
  key: z.enum(["announcement_bar", "hero", "contact", "bank_details"]),
  value: z.record(z.unknown()),
});

const FaqSchema = z.object({
  type: z.literal("faq"),
  faq: z.object({
    id: z.string().optional(),
    question_en: z.string().min(3),
    question_si: z.string().optional(),
    answer_en: z.string().min(3),
    answer_si: z.string().optional(),
    category: z.string().optional(),
    display_order: z.coerce.number().int().min(0).optional(),
    is_active: z.boolean().optional(),
  }),
});

export async function PATCH(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();

    if (body?.type === "setting") {
      const parsed = SettingSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid site setting payload." }, { status: 400 });
      }
      await updateSiteSetting(parsed.data.key, parsed.data.value);
      return NextResponse.json({ ok: true });
    }

    if (body?.type === "faq") {
      const parsed = FaqSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid FAQ payload." },
          { status: 400 }
        );
      }
      const f = parsed.data.faq;
      const faq = await upsertFaq({
        id: f.id,
        question_en: sanitizeText(f.question_en, 300),
        question_si: sanitizeText(f.question_si || f.question_en, 300),
        answer_en: sanitizeText(f.answer_en, 1200),
        answer_si: sanitizeText(f.answer_si || f.answer_en, 1200),
        category: sanitizeText(f.category || "general", 40),
        display_order: f.display_order,
        is_active: f.is_active ?? true,
      });
      return NextResponse.json({ faq });
    }

    return NextResponse.json({ error: "Invalid content update payload" }, { status: 400 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unable to update website content" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdminSession();
    const { searchParams } = new URL(request.url);
    const faqId = searchParams.get("faqId");
    if (!faqId) {
      return NextResponse.json({ error: "faqId is required." }, { status: 400 });
    }
    await deleteFaq(faqId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unable to delete FAQ" }, { status: 500 });
  }
}
