import { NextResponse } from "next/server";
import Twilio from "twilio";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
    const apiKey = process.env.TWILIO_API_KEY?.trim();
    const apiSecret = process.env.TWILIO_API_SECRET?.trim();
    const appSid = process.env.TWILIO_APP_SID?.trim();

    if (!accountSid || !apiKey || !apiSecret || !appSid) {
      return NextResponse.json(
        { error: "Twilio env vars mangler" },
        { status: 500 }
      );
    }

    const AccessToken = Twilio.jwt.AccessToken;
    const VoiceGrant = AccessToken.VoiceGrant;

    const token = new AccessToken(
      accountSid,
      apiKey,
      apiSecret,
      { identity: "oresund_agent" }
    );

    token.addGrant(
      new VoiceGrant({
        outgoingApplicationSid: appSid,
        incomingAllow: true,
      })
    );

    return NextResponse.json({
      token: token.toJwt(),
    });
  } catch (err) {
    console.error("Token error:", err);
    return NextResponse.json({ error: "Token generation failed" }, { status: 500 });
  }
}
