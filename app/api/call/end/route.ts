import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: Request) {
  try {
    const { callLogId, durationSeconds, status, note } = await req.json();

    if (!callLogId)
      return NextResponse.json({ error: "Missing callLogId" }, { status: 400 });

    await supabaseAdmin
      .from("call_logs")
      .update({
        ended_at: new Date().toISOString(),
        duration_seconds: durationSeconds,
        status,
        note,
      })
      .eq("id", callLogId);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
