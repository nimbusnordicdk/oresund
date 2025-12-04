"use client";

import { useEffect, useState, useRef } from "react";
import { Device } from "@twilio/voice-sdk";

export type CallStatus =
  | "idle"
  | "connecting"
  | "ringing"
  | "on-call"
  | "completed"
  | "failed";

export function useVoip() {
  const deviceRef = useRef<Device | null>(null);
  const [status, setStatus] = useState<CallStatus>("idle");
  const [incomingNumber, setIncomingNumber] = useState<string | null>(null);

  // -------------------------
  // INIT DEVICE
  // -------------------------
  async function initDevice() {
    if (deviceRef.current) return;

    const tokenRes = await fetch("/api/voip/token");
    const { token } = await tokenRes.json();

    const device = new Device(token, {
      logLevel: "error",
    });

    device.on("incoming", (conn) => {
      setIncomingNumber(conn.parameters.From);
    });

    deviceRef.current = device;
  }

  useEffect(() => {
    initDevice();
  }, []);

  // -------------------------
  // MAKE CALL
  // -------------------------
  async function call(number: string) {
    if (!deviceRef.current) await initDevice();

    setStatus("connecting");

    try {
      const connection = await deviceRef.current!.connect({ params: { To: number } });

      connection.on("ringing", () => setStatus("ringing"));
      connection.on("accept", () => setStatus("on-call"));
      connection.on("disconnect", () => setStatus("completed"));
      connection.on("cancel", () => setStatus("failed"));

    } catch (err) {
      setStatus("failed");
    }
  }

  // -------------------------
  // HANGUP
  // -------------------------
  function hangup() {
    deviceRef.current?.disconnectAll();
    setStatus("idle");
  }

  return {
    status,
    incomingNumber,
    call,
    hangup,
  };
}
