import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { updateCustomerAdmin } from "@/lib/db/repository";
import { sanitizeText } from "@/lib/security/sanitize";

const CustomerPatchSchema = z.object({
  full_name: z.string().min(2).optional(),
  phone: z.string().nullable().optional(),
  country: z.string().min(2).optional(),
  preferred_language: z.enum(["en", "si"]).optional(),
  notes: z.string().nullable().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const body = await request.json();
    const parsed = CustomerPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid customer update" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const customer = await updateCustomerAdmin(id, {
      ...(d.full_name !== undefined ? { full_name: sanitizeText(d.full_name, 120) } : {}),
      ...(d.phone !== undefined ? { phone: d.phone ? sanitizeText(d.phone, 40) : null } : {}),
      ...(d.country !== undefined ? { country: sanitizeText(d.country, 80) } : {}),
      ...(d.preferred_language !== undefined ? { preferred_language: d.preferred_language } : {}),
      ...(d.notes !== undefined ? { notes: d.notes ? sanitizeText(d.notes, 1000) : null } : {}),
    });

    return NextResponse.json({ customer });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unable to update customer" }, { status: 500 });
  }
}
