"use client";

import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import { supabase } from "@/lib/supabaseClient";
import { getCurrentBureau } from "@/lib/getCurrentBureau";

type ClosedLead = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  amount: number | null;
  commission_percent: number | null;
  commission_amount: number | null;
  created_at: string;
};

export default function BureauClosedPage() {
  const [bureauName, setBureauName] = useState("");
  const [closed, setClosed] = useState<ClosedLead[]>([]);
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

      const { data, error } = await supabase
        .from("closed_leads")
        .select("*")
        .eq("bureau_id", bureau.id)
        .order("created_at", { ascending: false });

      if (!error && data) setClosed(data as ClosedLead[]);

      setLoading(false);
    }

    load();
  }, []);

  function formatDate(dateString: string) {
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("da-DK");
  }

  function formatMoney(num: number | null) {
    if (num == null) return "-";
    return num.toLocaleString("da-DK", {
      style: "currency",
      currency: "DKK",
      minimumFractionDigits: 0,
    });
  }

  return (
    <PageWrapper>
      <h1 className="page-title">Lukkede kunder</h1>
      <p style={{ marginTop: -6, marginBottom: 20 }}>
        Leads lukket som kunder for <strong>{bureauName || "..."}</strong>
      </p>

      <div className="card">
        {loading ? (
          <p>Henter lukkede kunder...</p>
        ) : closed.length === 0 ? (
          <p style={{ color: "var(--text-soft)" }}>Ingen lukkede kunder endnu.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Navn</th>
                <th>Email</th>
                <th>Telefon</th>
                <th>Website</th>
                <th>Dato</th>
                <th>Fakturabeløb</th>
                <th>Kommission</th>
              </tr>
            </thead>
            <tbody>
              {closed.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.phone}</td>
                  <td>{c.website}</td>
                  <td>{formatDate(c.created_at)}</td>
                  <td>{formatMoney(c.amount)}</td>
                  <td>
                    {c.commission_percent != null
                      ? `${c.commission_percent}%`
                      : "-"}
                    {c.commission_amount != null &&
                      ` (${formatMoney(c.commission_amount)})`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </PageWrapper>
  );
}
