"use client";

import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import { supabase } from "@/lib/supabaseClient";

import LeadEditorModal from "@/components/LeadEditorModal";
import MeetingModal from "@/components/MeetingModal";

type Lead = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  status: string;
  note: any | null;
  campaign_data: any | null;
  created_at: string;
  meeting_at: string | null;
  bureau_id?: string; // tilføjet til Kunde Lukket knappen
};

type Bureau = {
  id: string;
  name: string;
};

export default function AllLeadsPage() {
  const [bureaus, setBureaus] = useState<Bureau[]>([]);
  const [leadsByBureau, setLeadsByBureau] = useState<Record<string, Lead[]>>({});
  const [loading, setLoading] = useState(true);

  // MODALS
  const [editorOpen, setEditorOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [selectedBureauId, setSelectedBureauId] = useState<string | null>(null);

  // ---------------------------------------------------
  // LOAD DATA
  // ---------------------------------------------------

  async function loadBureaus() {
    const { data } = await supabase
      .from("bureaus")
      .select("id, name")
      .order("name", { ascending: true });

    if (data) setBureaus(data);
  }

  async function loadLeadsForBureau(bureau: Bureau) {
    const table = `leads_${bureau.id.replace(/-/g, "_")}`;

    const { data } = await supabase
      .from(table)
      .select("*")
      .order("created_at", { ascending: false });

    return data || [];
  }

  async function loadAllLeads() {
    const result: Record<string, Lead[]> = {};

    for (const b of bureaus) {
      const leads = await loadLeadsForBureau(b);
      result[b.id] = leads;
    }

    setLeadsByBureau(result);
  }

  useEffect(() => {
    loadBureaus();
  }, []);

  useEffect(() => {
    if (bureaus.length === 0) return;
    setLoading(true);
    loadAllLeads().finally(() => setLoading(false));
  }, [bureaus]);

  // ---------------------------------------------------
  // UPDATE STATUS
  // ---------------------------------------------------

  async function updateStatus(leadId: string, bureauId: string, newStatus: string) {
    const table = `leads_${bureauId.replace(/-/g, "_")}`;

    await supabase.from(table).update({ status: newStatus }).eq("id", leadId);

    setLeadsByBureau((prev) => {
      const copy = { ...prev };
      copy[bureauId] = copy[bureauId].map((l) =>
        l.id === leadId ? { ...l, status: newStatus } : l
      );
      return copy;
    });
  }

  // ---------------------------------------------------
  // SAVE EDITOR
  // ---------------------------------------------------

  async function saveLeadEditor(updated: any) {
    if (!selectedLead || !selectedBureauId) return;

    const table = `leads_${selectedBureauId.replace(/-/g, "_")}`;

    await supabase
      .from(table)
      .update({
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        website: updated.website,
        note: updated.note,
      })
      .eq("id", selectedLead.id);

    setLeadsByBureau((prev) => {
      const copy = { ...prev };
      copy[selectedBureauId] = copy[selectedBureauId].map((l) =>
        l.id === selectedLead.id ? { ...l, ...updated } : l
      );
      return copy;
    });

    setEditorOpen(false);
  }

  // ---------------------------------------------------
  // SAVE MEETING
  // ---------------------------------------------------

  async function saveMeeting(dateTime: string | null) {
    if (!selectedLead || !selectedBureauId) return;

    const table = `leads_${selectedBureauId.replace(/-/g, "_")}`;

    await supabase
      .from(table)
      .update({
        meeting_at: dateTime,
        status: dateTime ? "Møde booket" : "Nyt lead",
      })
      .eq("id", selectedLead.id);

    setLeadsByBureau((prev) => {
      const copy = { ...prev };
      copy[selectedBureauId] = copy[selectedBureauId].map((l) =>
        l.id === selectedLead.id
          ? { ...l, meeting_at: dateTime, status: "Møde booket" }
          : l
      );
      return copy;
    });

    setMeetingOpen(false);
  }

  // ---------------------------------------------------
  // HELPERS
  // ---------------------------------------------------

  function formatMeeting(date: string | null) {
    if (!date) return "Ingen møde";
    const d = new Date(date);
    return d.toLocaleString("da-DK", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function previewCampaign(data: any) {
    if (!data) return "N/A";

    const text = JSON.stringify(data);
    return text.length > 40 ? text.slice(0, 40) + "..." : text;
  }

  // ---------------------------------------------------
  // RENDER
  // ---------------------------------------------------

  return (
    <PageWrapper>
      <h1 className="page-title">Alle leads</h1>

      {/* BUREAU-SEKTIONER */}
      {!loading &&
        bureaus.map((b) => {
          let leads = [...(leadsByBureau[b.id] || [])];

          return (
            <div key={b.id} style={{ marginBottom: 60 }}>
              <h2
                style={{
                  fontSize: "1.4rem",
                  fontWeight: 600,
                  marginBottom: 20,
                }}
              >
                {b.name}
              </h2>

              <div className="card">
                <table>
                  <thead>
                    <tr>
                      <th>Navn</th>
                      <th>Email</th>
                      <th>Telefon</th>
                      <th>Status</th>
                      <th>Kampagne</th>
                      <th>Møde</th>
                      <th>Handling</th>
                    </tr>
                  </thead>

                  <tbody>
                    {leads.length === 0 && (
                      <tr>
                        <td colSpan={7} style={{ padding: 20, opacity: 0.6 }}>
                          Ingen leads i dette bureau.
                        </td>
                      </tr>
                    )}

                    {leads.map((lead) => (
                      <tr key={lead.id}>
                        <td>{lead.name}</td>
                        <td>{lead.email}</td>
                        <td>{lead.phone}</td>

                        {/* STATUS */}
                        <td>
                          <select
                            value={lead.status}
                            onChange={(e) =>
                              updateStatus(lead.id, b.id, e.target.value)
                            }
                          >
                            <option>Nyt lead</option>
                            <option>Møde booket</option>
                            <option>Ringer igen</option>
                            <option>Tog ikke telefonen</option>
                          </select>
                        </td>

                        {/* KAMPAGNEDATA */}
                        <td style={{ fontSize: "0.85rem", color: "var(--text-soft)" }}>
                          {previewCampaign(lead.campaign_data)}
                        </td>

                        {/* MØDE */}
                        <td>
                          {formatMeeting(lead.meeting_at)}

                          <button
                            className="btn-secondary"
                            style={{
                              padding: "4px 8px",
                              fontSize: "0.75rem",
                              marginLeft: 10,
                            }}
                            onClick={() => {
                              setSelectedLead({ ...lead, bureau_id: b.id });
                              setSelectedBureauId(b.id);
                              setMeetingOpen(true);
                            }}
                          >
                            {lead.meeting_at ? "Redigér" : "Book møde"}
                          </button>
                        </td>

                        {/* HANDLINGER */}
                        <td>
                          <div className="action-icons">
                            {/* EDITOR */}
                            <span
                              className="icon-btn edit"
                              onClick={() => {
                                setSelectedLead({ ...lead, bureau_id: b.id });
                                setSelectedBureauId(b.id);
                                setEditorOpen(true);
                              }}
                            >
                              <svg
                                fill="none"
                                strokeWidth="2"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M16.862 3.487l3.651 3.651-12.27 12.27-4.387.735.735-4.387 12.27-12.27z" />
                              </svg>
                            </span>

                            {/* RING OP (ikke ændret) */}
                            <span
                              className="icon-btn"
                              style={{ border: "1px solid var(--border)" }}
                            >
                              <svg
                                fill="none"
                                strokeWidth="2"
                                stroke="#000"
                                viewBox="0 0 24 24"
                              >
                                <path d="M3 5.75C3 4.79 3.79 4 4.75 4h2.23c.59 0 1.12.34 1.36.87l1.47 3.21a1.75 1.75 0 01-.41 1.9l-1.36 1.36c1.09 2.43 2.99 4.33 5.42 5.42l1.36-1.36c.51-.51 1.31-.67 1.9-.41l3.21 1.47c.53.24.87.77.87 1.36v2.23c0 .96-.79 1.75-1.75 1.75A16.25 16.25 0 013 5.75z" />
                              </svg>
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}

      {/* MODALS */}
      <LeadEditorModal
        key={selectedLead?.id || "no-lead"}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        lead={selectedLead}
        onSave={saveLeadEditor}
      />

      <MeetingModal
        key={selectedLead?.id || "no-meet"}
        open={meetingOpen}
        onClose={() => setMeetingOpen(false)}
        lead={selectedLead}
        initialValue={selectedLead?.meeting_at || null}
        onSave={saveMeeting}
      />
    </PageWrapper>
  );
}
