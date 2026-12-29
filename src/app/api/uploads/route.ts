import crypto from "crypto";
import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { createSupabaseAdminClient, isSupabaseServiceConfigured } from "@/lib/supabase/server";
import { checkRateLimit, getClientIdentifier } from "@/lib/security/rate-limit";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

function matchesMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (mimeType === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export async function POST(request: Request) {
  const rl = checkRateLimit(`upload:${getClientIdentifier(request)}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many uploads. Please wait a moment." }, { status: 429 });
  }

  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { error: "Authentication required to upload images." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const files = [
      ...formData.getAll("files"),
      ...formData.getAll("file"),
    ].filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return NextResponse.json({ error: "No image files were uploaded." }, { status: 400 });
    }
    if (files.length > 8) {
      return NextResponse.json({ error: "You can upload up to 8 images per order." }, { status: 400 });
    }

    const uploaded: {
      fileName: string;
      fileUrl: string;
      storagePath: string;
      mimeType: string;
      fileSize: number;
    }[] = [];

    const supabaseAdmin = isSupabaseServiceConfigured() ? createSupabaseAdminClient() : null;
    const localUploadDir = path.join(process.cwd(), "public", "uploads");
    if (!supabaseAdmin && !fs.existsSync(localUploadDir)) {
      fs.mkdirSync(localUploadDir, { recursive: true });
    }

    for (const file of files) {
      const ext = ALLOWED_MIME_TYPES[file.type];
      if (!ext) {
        return NextResponse.json(
          { error: `Unsupported file type (${file.type}). Allowed: JPG, PNG, WebP.` },
          { status: 400 }
        );
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds the 5MB size limit.` },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      if (!matchesMagicBytes(buffer, file.type)) {
        return NextResponse.json(
          { error: `File "${file.name}" does not match a valid ${file.type} image signature.` },
          { status: 400 }
        );
      }
      const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;

      if (supabaseAdmin) {
        const storagePath = `orders/${uniqueName}`;
        const { error } = await supabaseAdmin.storage
          .from("invitation-media")
          .upload(storagePath, buffer, { contentType: file.type, upsert: false });
        if (error) {
          return NextResponse.json({ error: `Storage error: ${error.message}` }, { status: 500 });
        }
        const { data: pub } = supabaseAdmin.storage
          .from("invitation-media")
          .getPublicUrl(storagePath);

        uploaded.push({
          fileName: file.name,
          fileUrl: pub.publicUrl,
          storagePath,
          mimeType: file.type,
          fileSize: file.size,
        });
      } else {
        const dest = path.join(localUploadDir, uniqueName);
        fs.writeFileSync(dest, buffer);
        uploaded.push({
          fileName: file.name,
          fileUrl: `/uploads/${uniqueName}`,
          storagePath: `public/uploads/${uniqueName}`,
          mimeType: file.type,
          fileSize: file.size,
        });
      }
    }

    return NextResponse.json({ uploads: uploaded }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to process image upload." }, { status: 500 });
  }
}
