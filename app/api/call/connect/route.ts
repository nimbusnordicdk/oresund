import twilio from "twilio";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: Request) {
  const body = await req.text();
  const params = new URLSearchParams(body);
  const to = params.get("To");

  const twiml = new twilio.twiml.VoiceResponse();

  if (!to) {
    twiml.say("No number provided");
    return new Response(twiml.toString(), {
      headers: { "Content-Type": "text/xml" },
    });
  }

  // Hent caller ID fra ENV (bygger settings senere)
  const callerId = process.env.TWILIO_DEFAULT_CALLER_ID!;

  const dial = twiml.dial({
    callerId,
  });

  dial.number(to);

  return new Response(twiml.toString(), {
    headers: { "Content-Type": "text/xml" },
  });
}
