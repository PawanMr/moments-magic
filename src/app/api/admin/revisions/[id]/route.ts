import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { updateRevisionAdmin } from "@/lib/db/repository";

const RevisionPatchSchema = z.object({
  status: z.enum(["pending", "in_progress", "approved", "rejected"]),
  adminResponse: z.string().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const body = await request.json();
    const parsed = RevisionPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid revision update" }, { status: 400 });
    }
    const revision = await updateRevisionAdmin(
      id,
      parsed.data.status,
      parsed.data.adminResponse
    );
    return NextResponse.json({ revision });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unable to update revision" }, { status: 500 });
  }
}
