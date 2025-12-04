import { NextResponse } from "next/server";
import twilio from "twilio";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: Request) {
  try {
    const { phone, userId } = await req.json();

    if (!phone || !userId) {
      return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
    }

    // Hent Twilio settings
    const { data: settings } = await supabaseAdmin
      .from("users_settings")
      .select("twilio_from")
      .eq("user_id", userId)
      .single();

    if (!settings?.twilio_from) {
      return NextResponse.json(
        { error: "Du skal udfylde dine Twilio-indstillinger først" },
        { status: 400 }
      );
    }

    // Twilio client via API KEY (korrekt til WebRTC)
    const client = twilio(
      process.env.TWILIO_API_KEY_SID!,
      process.env.TWILIO_API_KEY_SECRET!,
      { accountSid: process.env.TWILIO_ACCOUNT_SID! }
    );

    // Ringer ud via TwiML App
    const call = await client.calls.create({
      to: phone, // Kunden
      from: settings.twilio_from,
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/call/connect`,
    });

    // Call log
    const { data: logData } = await supabaseAdmin
      .from("call_logs")
      .insert({
        user_id: userId,
        phone,
        call_sid: call.sid,
        status: "ringer op",
        started_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    return NextResponse.json({
      success: true,
      callLogId: logData?.id || null,
    });
  } catch (error) {
    console.error("Twilio call error:", error);
    return NextResponse.json(
      { error: "Failed to initiate call" },
      { status: 500 }
    );
  }
}
