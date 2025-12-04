import Twilio from "twilio";

export async function POST(req: Request) {
  const twiml = new Twilio.twiml.VoiceResponse();

  const form = await req.formData();
  const phone =
    form.get("To")?.toString() ||
    form.get("phone")?.toString();

  twiml.say("Connecting call.");
  const dial = twiml.dial({
    callerId: process.env.TWILIO_DEFAULT_CALLER_ID!,
  });

  // Hvis ikke angivet nummer → fallback
  dial.number(phone || "+4550505050");

  return new Response(twiml.toString(), {
    headers: { "Content-Type": "text/xml" },
  });
}
