import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedSession } from "@/lib/auth/session";
import { createRevision } from "@/lib/db/repository";
import { sanitizeText } from "@/lib/security/sanitize";

const RevisionSchema = z.object({
  orderId: z.string().min(1),
  message: z.string().min(5, "Please describe the revision you would like (at least 5 characters)"),
});

export async function POST(request: Request) {
  try {
    const session = await requireAuthenticatedSession();
    const body = await request.json();
    const parsed = RevisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid revision request" },
        { status: 400 }
      );
    }

    const revision = await createRevision({
      orderId: parsed.data.orderId,
      profileId: session.userId,
      email: session.email,
      message: sanitizeText(parsed.data.message, 1500),
    });

    return NextResponse.json({ revision }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "You can only request revisions on your own orders" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unable to submit revision request" }, { status: 500 });
  }
}
