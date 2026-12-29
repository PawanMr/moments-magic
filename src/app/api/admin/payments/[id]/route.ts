import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { updatePaymentStatusAdmin } from "@/lib/db/repository";

const PaymentPatchSchema = z.object({
  status: z.enum(["pending", "verified", "failed", "refunded"]),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdminSession();
    const { id } = await params;
    const body = await request.json();
    const parsed = PaymentPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment status" }, { status: 400 });
    }

    const payment = await updatePaymentStatusAdmin(id, parsed.data.status, admin.userId);
    return NextResponse.json({ payment });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const msg = err instanceof Error ? err.message : "Unable to update payment";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
