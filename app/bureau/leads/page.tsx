"use client";

import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import { supabase } from "@/lib/supabaseClient";
import { getCurrentBureau } from "@/lib/getCurrentBureau";

type Lead = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  status: string;
  campaign_data: any | null;
  created_at: string;
  meeting_at: string | null;
};

export default function BureauLeadsPage() {
  const [bureauName, setBureauName] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);

      const bureau = await getCurrentBureau();
      if (!bureau) {
        setBureauName("Ukendt bureau");
        setLoading(false);
        return;
      }

      setBureauName(bureau.name);

      const table = `leads_${bureau.id.replace(/-/g, "_")}`;

      const { data, error } = await supabase
        .from(table)
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) setLeads(data as Lead[]);

      setLoading(false);
    }

    load();
  }, []);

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

  return (
    <PageWrapper>
      <h1 className="page-title">Leads</h1>
      <p style={{ marginTop: -6, marginBottom: 20 }}>
        {bureauName ? `Leads for ${bureauName}` : "Indlæser bureau..."}
      </p>

      <div className="card">
        {loading ? (
          <p>Henter leads...</p>
        ) : leads.length === 0 ? (
          <p style={{ color: "var(--text-soft)" }}>Ingen leads endnu.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Navn</th>
                <th>Email</th>
                <th>Telefon</th>
                <th>Status</th>
                <th>Kampagne</th>
                <th>Møde</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td>{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.phone}</td>
                  <td>{lead.status}</td>
                  <td
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--text-soft)",
                    }}
                  >
                    {previewCampaign(lead.campaign_data)}
                  </td>
                  <td>{formatMeeting(lead.meeting_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </PageWrapper>
  );
}
