import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import {
  getOrderById,
  recordPayment,
  updateOrderAdmin,
} from "@/lib/db/repository";

const UpdateOrderSchema = z.object({
  status: z
    .enum([
      "Pending",
      "Reviewing",
      "Awaiting Payment",
      "Paid",
      "Designing",
      "Revision Requested",
      "Approved",
      "Delivered",
      "Cancelled",
    ])
    .optional(),
  payment_status: z.enum(["pending", "verified", "failed", "refunded"]).optional(),
  internal_notes: z.string().optional(),
  verifyPaymentReference: z.string().optional(),
});

function authErrorResponse(err: unknown) {
  if (err instanceof Error && err.message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (err instanceof Error && err.message === "FORBIDDEN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const msg = err instanceof Error ? err.message : "Server error";
  return NextResponse.json({ error: msg }, { status: 500 });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdminSession();
    const { id } = await params;
    const body = await request.json();
    const parsed = UpdateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid order update payload" }, { status: 400 });
    }

    if (parsed.data.payment_status === "verified") {
      const order = await getOrderById(id);
      if (!order) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }
      await recordPayment({
        orderId: order.id,
        gateway: "manual",
        currency: order.currency,
        amount: order.total_amount,
        status: "verified",
        transactionReference:
          parsed.data.verifyPaymentReference || `ADMIN-${order.order_number}`,
        verifiedBy: admin.userId,
      });
    }

    const updated = await updateOrderAdmin(id, {
      status: parsed.data.status,
      payment_status: parsed.data.payment_status,
      internal_notes: parsed.data.internal_notes,
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    return authErrorResponse(err);
  }
}
