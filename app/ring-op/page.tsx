"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import PageWrapper from "@/components/PageWrapper";
import { supabase } from "@/lib/supabaseClient";
import CallNotesEditor from "@/components/CallNotesEditor";
import ReadOnlyNoteView from "@/components/ReadOnlyNoteView";
import VoipTestClient from "@/components/VoipTestClient";
import { Device } from "@twilio/voice-sdk";


// =========================
//  Twilio Client (WebRTC)
// =========================

type CallLog = {
  id: string;
  phone: string;
  status: string | null;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number | null;
  note: string | null;
};

export default function RingOpPage() {
  const [country, setCountry] = useState("+45");
  const [localPhone, setLocalPhone] = useState("");
  const fullNumber = `${country}${localPhone}`;

  // VoIP Device
  const deviceRef = useRef<any>(null);
  const endingRef = useRef(false);

  // UI state
  const [status, setStatus] = useState<"idle" | "calling" | "in-call">("idle");
  const [timer, setTimer] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const [currentCallLogId, setCurrentCallLogId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");

  const [logs, setLogs] = useState<CallLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [noteView, setNoteView] = useState<CallLog | null>(null);

  // =========================
  //   LOAD LOGS
  // =========================
  async function loadLogs() {
    setLoadingLogs(true);

    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;

    const { data } = await supabase
      .from("call_logs")
      .select("*")
      .eq("user_id", auth.user.id)
      .order("started_at", { ascending: false });

    if (data) setLogs(data);

    setLoadingLogs(false);
  }

  useEffect(() => {
    loadLogs();
  }, []);

  // =========================
  //   TIMER
  // =========================
  function startTimer() {
    if (timerRef.current) return;
    timerRef.current = setInterval(() => {
      setTimer((t) => t + 1);
    }, 1000);
  }
  function stopTimer() {
    if (!timerRef.current) return;
    clearInterval(timerRef.current);
    timerRef.current = null;
  }
  function resetState() {
    setStatus("idle");
    stopTimer();
    setTimer(0);
    setNoteText("");
    setCurrentCallLogId(null);
  }

  // =========================
  //  INITIALIZE TWILIO DEVICE
  // =========================
  async function initDevice() {
    try {
      const tokenRes = await fetch("/api/voip/token", { cache: "no-store" });
      const { token } = await tokenRes.json();

      if (!token) throw new Error("Twilio token mangler");

      const device = new Device(token, { logLevel: 1 });

      device.on("registered", () => console.log("Twilio Device Ready"));
      device.on("ready", () => console.log("Twilio transport klar"));
      device.on("connect", () => {
        setStatus("in-call");
        startTimer();
      });
      device.on("disconnect", handleEndCall);
      device.on("error", (e: any) => {
        console.error("Twilio error", e);
        setStatus("idle");
      });

      await device.register();

      deviceRef.current = device;
    } catch (err) {
      console.error("Token/init fejl:", err);
      setStatus("idle");
    }
  }

  useEffect(() => {
    if (typeof window !== "undefined" && !deviceRef.current) {
      initDevice();
    }

    return () => {
      deviceRef.current?.destroy?.();
    };
  }, []);

  // =========================
  //  START CALL (VOIP)
  // =========================
  async function handleStartCall(e: FormEvent) {
    e.preventDefault();

    if (!localPhone) return alert("Indtast telefonnummer");

    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return alert("Ingen bruger-session");

    setStatus("calling");

    // Start opkald
    if (!deviceRef.current) {
      await initDevice();
    }

    if (!deviceRef.current) {
      alert("Twilio er ikke klar – prøv igen");
      return;
    }

    deviceRef.current.connect({ To: fullNumber });

    // Opret call log
    const { data: log } = await supabase
      .from("call_logs")
      .insert({
        user_id: auth.user.id,
        phone: fullNumber,
        status: "ringer op",
        started_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    setCurrentCallLogId(log?.id || null);
  }

  // =========================
  //  END CALL
  // =========================
  async function handleEndCall() {
    if (endingRef.current) return;
    endingRef.current = true;

    try {
      try {
        deviceRef.current?.disconnectAll?.();
      } catch (err) {
        console.error("Disconnect error", err);
      }

      if (currentCallLogId) {
        await supabase
          .from("call_logs")
          .update({
            ended_at: new Date().toISOString(),
            duration_seconds: timer,
            status: "afsluttet",
            note: noteText || null,
          })
          .eq("id", currentCallLogId);
      }

      resetState();
      await loadLogs();
    } catch (err) {
      console.error("End call update/log error", err);
    } finally {
      endingRef.current = false;
    }
  }

  // =========================
  //  HELPERS
  // =========================
  const formatDate = (d: string) =>
    new Date(d).toLocaleString("da-DK") || "-";

  const formatDuration = (sec: number | null) => {
    if (sec == null) return "-";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // =========================
  //  UI RENDER
  // =========================
  return (
    <PageWrapper>
      <h1 className="page-title">Ring op</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1.3fr) minmax(0,1fr)",
          gap: 24,
        }}
      >
        {/* LEFT — call + logs */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* CALL BOX */}
          <div className="card">
            <h2 style={{ marginBottom: 16 }}>Nyt opkald</h2>

            <form onSubmit={handleStartCall} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", gap: 8 }}>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  disabled={status !== "idle"}
                >
                  <option value="+45">🇩🇰 +45</option>
                  <option value="+46">🇸🇪 +46</option>
                  <option value="+47">🇳🇴 +47</option>
                  <option value="+44">🇬🇧 +44</option>
                  <option value="+49">🇩🇪 +49</option>
                </select>

                <input
                  type="tel"
                  value={localPhone}
                  onChange={(e) =>
                    setLocalPhone(e.target.value.replace(/\D/g, ""))
                  }
                  disabled={status !== "idle"}
                  placeholder="Telefonnummer"
                />
              </div>

              {status === "idle" && (
                <button type="submit">Ring op</button>
              )}
            </form>

            {status !== "idle" && (
              <div style={{ marginTop: 16, borderTop: "1px solid var(--border)", paddingTop: 16 }}>
                <p>Status:</p>
                <strong>
                  {status === "calling" ? "Ringer op..." : "Samtale aktiv"}
                </strong>

                <p style={{ marginTop: 10 }}>Tid:</p>
                <p>{formatDuration(timer)}</p>

                <button onClick={handleEndCall} style={{ marginTop: 16, background: "#d11a2a" }}>
                  Afslut opkald
                </button>
              </div>
            )}
          </div>

          {/* LOGS */}
          <div className="card">
            <h2 style={{ marginBottom: 14 }}>Tidligere opkald</h2>

            {loadingLogs ? (
              <p>Henter...</p>
            ) : logs.length === 0 ? (
              <p style={{ color: "var(--text-soft)" }}>Ingen opkald</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Telefon</th>
                    <th>Dato</th>
                    <th>Varighed</th>
                    <th>Status</th>
                    <th>Noter</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td>{log.phone}</td>
                      <td>{formatDate(log.started_at)}</td>
                      <td>{formatDuration(log.duration_seconds)}</td>
                      <td>{log.status}</td>
                      <td>
                        {log.note ? (
                          <button className="btn-secondary" onClick={() => setNoteView(log)}>
                            Se noter
                          </button>
                        ) : (
                          <span style={{ color: "var(--text-soft)" }}>Ingen</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* RIGHT — WYSIWYG */}
        <div className="card">
          <h2>Noter til opkald</h2>
          <CallNotesEditor value={noteText} onChange={setNoteText} height={380} />
        </div>
      </div>

      {/* NOTE MODAL */}
      {noteView && (
        <ReadOnlyNoteView
          phone={noteView.phone}
          started={formatDate(noteView.started_at)}
          note={noteView.note}
          onClose={() => setNoteView(null)}
        />
      )}
      <VoipTestClient />

    </PageWrapper>
  );
}
