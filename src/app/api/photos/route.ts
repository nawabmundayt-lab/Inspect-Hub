import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// POST /api/photos — receive base64 image, upload to Supabase Storage, return URL
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { base64, reportId, slotId } = await request.json();

  if (!base64 || typeof base64 !== "string") {
    return NextResponse.json({ error: "Missing base64" }, { status: 400 });
  }

  // Parse "data:image/jpeg;base64,<data>" → Buffer
  const matches = base64.match(/^data:(.+);base64,(.+)$/);
  if (!matches) {
    return NextResponse.json({ error: "Invalid base64 format" }, { status: 400 });
  }

  const mimeType = matches[1]; // e.g. "image/jpeg"
  const ext = mimeType.split("/")[1] ?? "jpg";
  const buffer = Buffer.from(matches[2], "base64");

  const fileName = `${user.id}/${reportId ?? "tmp"}/${slotId ?? Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("report-photos")
    .upload(fileName, buffer, {
      contentType: mimeType,
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: urlData } = supabase.storage
    .from("report-photos")
    .getPublicUrl(fileName);

  return NextResponse.json({ url: urlData.publicUrl, slotId });
}
