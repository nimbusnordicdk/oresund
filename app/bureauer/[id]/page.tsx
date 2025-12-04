"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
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
  created_at: string;
  meeting_at: string | null;
};

export default function BureauDetailPage() {
  const { id } = useParams();
  const table = `leads_${id.replace(/-/g, "_")}`;

  const [bureauName, setBureauName] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  // MODALS
  const [editorOpen, setEditorOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  // SORTERING
  const [sortBy, setSortBy] = useState("nyeste");

  async function loadBureau() {
    const { data } = await supabase
      .from("bureaus")
      .select("name")
      .eq("id", id)
      .single();

    if (data) setBureauName(data.name);
  }

  async function loadLeads() {
    setLoading(true);

    const { data, error } = await supabase
      .from(table)
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setLeads(data as Lead[]);
    }

    setLoading(false);
  }

  // ---------- UPDATE STATUS ----------
  async function updateStatus(leadId: string, newStatus: string) {
    await supabase.from(table).update({ status: newStatus }).eq("id", leadId);

    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId ? { ...l, status: newStatus } : l
      )
    );
  }

  // ---------- SAVE EDITOR ----------
  async function saveLeadEditor(updated: any) {
    if (!selectedLead) return;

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

    // Update UI
    setLeads((prev) =>
      prev.map((l) =>
        l.id === selectedLead.id
          ? { ...l, ...updated }
          : l
      )
    );

    setEditorOpen(false);
  }

  // ---------- SAVE MEETING ----------
  async function saveMeeting(dateTime: string | null) {
    if (!selectedLead) return;

    await supabase
      .from(table)
      .update({
        meeting_at: dateTime,
        status: dateTime ? "Møde booket" : "Nyt lead",
      })
      .eq("id", selectedLead.id);

    setLeads((prev) =>
      prev.map((l) =>
        l.id === selectedLead.id
          ? { ...l, meeting_at: dateTime, status: "Møde booket" }
          : l
      )
    );

    setMeetingOpen(false);
  }

  // ---------- SORTERING ----------
  const sortedLeads = [...leads].sort((a, b) => {
    if (sortBy === "nyeste") return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    if (sortBy === "ældste") return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    if (sortBy === "status") return a.status.localeCompare(b.status);
    return 0;
  });

  useEffect(() => {
    loadBureau();
    loadLeads();
  }, []);

  return (
    <PageWrapper>
      <h1 className="page-title">Leads</h1>

      {/* Bureau navn */}
      <div style={{ marginTop: -10, marginBottom: 25 }}>
        <h2 style={{ fontSize: "1.4rem", fontWeight: 600 }}>
          Bureau: {bureauName || "Indlæser..."}
        </h2>
      </div>

      {/* SORTERING */}
      <div className="card" style={{ marginBottom: 25 }}>
        <label style={{ marginBottom: 6, fontWeight: 600 }}>Sortér efter</label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{ width: 220 }}
        >
          <option value="nyeste">Nyeste først</option>
          <option value="ældste">Ældste først</option>
          <option value="status">Status</option>
        </select>
      </div>

      {/* LISTE */}
      <div className="card">
        {loading ? (
          <p>Henter leads...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Navn</th>
                <th>Email</th>
                <th>Telefon</th>
                <th>Status</th>
                <th>Kampagnedata</th>
                <th>Møde</th>
                <th>Handling</th>
              </tr>
            </thead>

            <tbody>
              {sortedLeads.map((lead) => (
                <tr key={lead.id}>
                  <td>{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.phone}</td>

                  {/* STATUS */}
                  <td>
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        updateStatus(lead.id, e.target.value)
                      }
                    >
                      <option>Nyt lead</option>
                      <option>Møde booket</option>
                      <option>Ringer igen</option>
                      <option>Tog ikke telefonen</option>
                    </select>
                  </td>

                  {/* KAMPAGNEDATA */}
                  <td>
                    <span style={{ color: "var(--text-soft)", fontSize: "0.85rem" }}>
                      {lead.note ? "Se detaljer →" : "Ingen data"}
                    </span>
                  </td>

                  {/* MØDE */}
                  <td>
                    {lead.meeting_at ? (
                      <span style={{ fontSize: "0.85rem" }}>
                        {new Date(lead.meeting_at).toLocaleString("da-DK")}
                      </span>
                    ) : (
                      <span style={{ color: "var(--text-soft)" }}>Ingen møde</span>
                    )}
                  </td>

                  {/* HANDLINGER */}
                  <td>
                    <div className="action-icons">

                      {/* REDIGER */}
                      <span
                        className="icon-btn edit"
                        onClick={() => {
                          setSelectedLead(lead);
                          setEditorOpen(true);
                        }}
                      >
                        <svg fill="none" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24">
                          <path d="M16.862 3.487l3.651 3.651-12.27 12.27-4.387.735.735-4.387 12.27-12.27z" />
                        </svg>
                      </span>

                      {/* BOOK MØDE */}
                      <span
                        className="icon-btn"
                        style={{ border: "1px solid var(--border)" }}
                        onClick={() => {
                          setSelectedLead(lead);
                          setMeetingOpen(true);
                        }}
                      >
                        📅
                      </span>

                      {/* RING OP */}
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
        )}
      </div>

      {/* MODALS */}
        <LeadEditorModal
        key={selectedLead?.id || "no-lead"}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        lead={selectedLead}
        onSave={saveLeadEditor}
        />


      <MeetingModal
        open={meetingOpen}
        onClose={() => setMeetingOpen(false)}
        lead={selectedLead}
        initialValue={selectedLead?.meeting_at || null}
        onSave={saveMeeting}
      />
    </PageWrapper>
  );
}
