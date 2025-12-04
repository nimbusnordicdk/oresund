"use client";

import { useState } from "react";
import * as TwilioVoice from "@twilio/voice-sdk";

export default function VoipTestClient() {
  const [device, setDevice] = useState<any>(null);
  const [status, setStatus] = useState("Idle");

  async function initTwilio() {
    try {
      setStatus("Henter token...");

      const res = await fetch("/api/voip/token");
      const json = await res.json();

      if (!json.token) {
        setStatus("Token fejl");
        return;
      }

      setStatus("Initialiserer device...");

      const dev = new TwilioVoice.Device(json.token, {
        logLevel: 1,
      });

      dev.on("registered", () => setStatus("Klar ✔"));
      dev.on("ready", () => setStatus("WebRTC klar ✔"));
      dev.on("connect", () => setStatus("Forbundet til opkald"));
      dev.on("disconnect", () => setStatus("Afbrudt"));
      dev.on("error", (err: any) => {
        console.error("Twilio error", err);
        setStatus("Fejl: " + err.message);
      });

      await dev.register();

      setDevice(dev);
    } catch (err: any) {
      console.error("Init fejl:", err);
      setStatus("Init fejl");
    }
  }

  async function callTest() {
    if (!device) {
      setStatus("Device er ikke klar");
      return;
    }

    setStatus("Ringer...");
    device.connect({ To: "+4530303030" });
  }

  return (
    <div className="card">
      <h2>VOIP Test</h2>
      <p>Status: {status}</p>

      <button onClick={initTwilio}>Start WebRTC</button>
      <button onClick={callTest}>Ring testnummer</button>
    </div>
  );
}
