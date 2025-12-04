"use client";

import { useState, useEffect } from "react";
import PageWrapper from "@/components/PageWrapper";
import { supabase } from "@/lib/supabaseClient";

export default function SettingsPage() {
  const [twilioNumber, setTwilioNumber] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data, error } = await supabase
      .from("agents")
      .select("twilio_number")
      .single();

    if (!error && data) {
      setTwilioNumber(data.twilio_number || "");
    }
  }

  async function save() {
    await supabase.from("agents").update({ twilio_number: twilioNumber }).eq("id", "me");
    alert("Gemte!");
  }

  return (
    <PageWrapper>
      <h1 className="page-title">Indstillinger</h1>

      <div className="card" style={{ maxWidth: 500 }}>
        <label>Dit Twilio-udgående nummer</label>
        <input
          type="text"
          placeholder="+45xxxxxxx"
          value={twilioNumber}
          onChange={(e) => setTwilioNumber(e.target.value)}
        />

        <button style={{ marginTop: 20 }} onClick={save}>
          Gem indstillinger
        </button>
      </div>
    </PageWrapper>
  );
}
