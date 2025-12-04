"use client";

import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import { supabase } from "@/lib/supabaseClient";

type ClosedLead = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  note: any | null;
  campaign_data: any | null;
  created_at: string;
  closed_at: string;
  bureau_id: string | null;
};

type Bureau = {
  id: string;
  name: string;
};

export default function ClosedLeadsPage() {
  const [leads, setLeads] = useState<ClosedLead[]>([]);
  const [bureaus, setBureaus] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  async function loadBureaus() {
    const { data } = await supabase.from("bureaus").select("id, name");
    if (!data) return;

    const dict: Record<string, string> = {};
    data.forEach((b) => (dict[b.id] = b.name));

    setBureaus(dict);
  }

  async function loadClosed() {
    const { data } = await supabase
      .from("closed_leads")
      .select("*")
      .order("closed_at", { ascending: false });

    if (data) setLeads(data);
  }

  useEffect(() => {
    loadBureaus();
    loadClosed().finally(() => setLoading(false));
  }, []);

  function format(dateString: string) {
    const d = new Date(dateString);
    return d.toLocaleString("da-DK");
  }

  return (
    <PageWrapper>
      <h1 className="page-title">Lukkede kunder</h1>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Navn</th>
              <th>Email</th>
              <th>Telefon</th>
              <th>Bureau</th>
              <th>Oprettet</th>
              <th>Lukket</th>
              <th>Kampagne</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} style={{ padding: 20 }}>
                  Henter...
                </td>
              </tr>
            )}

            {!loading && leads.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: 20, opacity: 0.6 }}>
                  Ingen lukkede kunder endnu.
                </td>
              </tr>
            )}

            {leads.map((lead) => (
              <tr key={lead.id}>
                <td>{lead.name}</td>
                <td>{lead.email}</td>
                <td>{lead.phone}</td>
                <td>{lead.bureau_id ? bureaus[lead.bureau_id] : "—"}</td>
                <td>{format(lead.created_at)}</td>
                <td>{format(lead.closed_at)}</td>
                <td style={{ fontSize: "0.85rem", color: "var(--text-soft)" }}>
                  {lead.campaign_data
                    ? JSON.stringify(lead.campaign_data).slice(0, 40) + "..."
                    : "N/A"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageWrapper>
  );
}
