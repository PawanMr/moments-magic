import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { updatePackage } from "@/lib/db/repository";

const PackagePatchSchema = z.object({
  name_en: z.string().min(2).optional(),
  name_si: z.string().min(1).optional(),
  description_en: z.string().optional(),
  description_si: z.string().optional(),
  features_en: z.array(z.string()).optional(),
  features_si: z.array(z.string()).optional(),
  price_lkr: z.coerce.number().min(0).optional(),
  price_usd: z.coerce.number().min(0).optional(),
  discount_percent: z.coerce.number().min(0).max(90).optional(),
  is_active: z.boolean().optional(),
  is_popular: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const body = await request.json();
    const parsed = PackagePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid package update" }, { status: 400 });
    }
    const pkg = await updatePackage(id, parsed.data);
    return NextResponse.json({ package: pkg });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unable to update package" }, { status: 500 });
  }
}
