"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function LeadEditorModal({
  open,
  onClose,
  lead,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  lead: any | null;
  onSave: (updated: any) => void;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    website: "",
    note: "",
  });

  useEffect(() => {
    if (lead) {
      setForm({
        name: lead.name || "",
        email: lead.email || "",
        phone: lead.phone || "",
        website: lead.website || "",
        note: lead.note || "",
      });
    }
  }, [lead]);

  if (!open || !lead) return null;

  // ---------------------------------------------------
  // KUNDE LUKKET HANDLING
  // ---------------------------------------------------
  async function handleCloseCustomer() {
    if (!lead) return;

    // 1. Bestem bureauets tabel
    const bureauId = lead.bureau_id || lead.bureauId; // sikrer kompatibilitet

    if (!bureauId) {
      alert("Ingen bureau reference på leadet.");
      return;
    }

    const table = `leads_${bureauId.replace(/-/g, "_")}`;

    // 2. Indsæt lead i closed_leads
    await supabase.from("closed_leads").insert({
      id: lead.id,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      website: lead.website,
      note: lead.note,
      campaign_data: lead.campaign_data,
      created_at: lead.created_at,
      closed_at: new Date().toISOString(),
      bureau_id: bureauId,
    });

    // 3. Slet lead fra original tabel
    await supabase.from(table).delete().eq("id", lead.id);

    onClose();
  }

  // ---------------------------------------------------

  return (
    <div className="modal-backdrop">
      <div className="modal" style={{ maxWidth: 650 }}>
        <button className="modal-close" onClick={onClose}>
          &times;
        </button>

        <h2 style={{ marginBottom: 20 }}>Redigér lead</h2>

        {/* FORM */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* NAVN */}
          <div>
            <label className="input-label">Navn</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="input-label">Email</label>
            <input
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          {/* TELEFON */}
          <div>
            <label className="input-label">Telefon</label>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          {/* WEBSITE */}
          <div>
            <label className="input-label">Website</label>
            <input
              className="input"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
          </div>

          {/* NOTE */}
          <div>
            <label className="input-label">Note</label>
            <textarea
              className="input"
              rows={5}
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </div>

          {/* KAMPAGNEDATA (read only preview) */}
          <div>
            <label className="input-label">Kampagnedata</label>
            <pre
              style={{
                background: "#f5f5f5",
                padding: 12,
                borderRadius: 8,
                fontSize: "0.85rem",
                maxHeight: 180,
                overflowY: "auto",
              }}
            >
              {lead.campaign_data
                ? JSON.stringify(lead.campaign_data, null, 2)
                : "N/A"}
            </pre>
          </div>
        </div>

        {/* BUTTONS */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 25,
          }}
        >
          <button
            className="btn"
            style={{ width: "48%" }}
            onClick={() => onSave(form)}
          >
            Gem ændringer
          </button>

          <button
            className="btn-danger"
            style={{ width: "48%" }}
            onClick={handleCloseCustomer}
          >
            Kunde lukket
          </button>
        </div>
      </div>
    </div>
  );
}
