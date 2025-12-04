"use client";

import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import { supabase } from "@/lib/supabaseClient";
import { getCurrentBureau } from "@/lib/getCurrentBureau";

type Invoice = {
  id: string;
  period_start: string | null;
  period_end: string | null;
  amount: number;
  file_url: string;
  created_at: string;
};

export default function BureauFakturaPage() {
  const [bureauName, setBureauName] = useState("");
  const [bureauId, setBureauId] = useState<string | null>(null);

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState("");
  const [amount, setAmount] = useState("");
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);

      const bureau = await getCurrentBureau();
      if (!bureau) {
        setLoading(false);
        return;
      }

      setBureauName(bureau.name);
      setBureauId(bureau.id);

      const { data, error } = await supabase
        .from("bureau_invoices")
        .select("*")
        .eq("bureau_id", bureau.id)
        .order("created_at", { ascending: false });

      if (!error && data) setInvoices(data as Invoice[]);

      setLoading(false);
    }

    load();
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!bureauId) return;
    if (!file) {
      alert("Vælg en faktura (PDF)");
      return;
    }
    if (!amount) {
      alert("Indtast beløb");
      return;
    }

    try {
      setUploading(true);

      const ext = file.name.split(".").pop();
      const path = `${bureauId}/${Date.now()}-${file.name}`;

      const { data: storageData, error: storageError } = await supabase.storage
        .from("bureau-invoices")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (storageError || !storageData) {
        console.error(storageError);
        alert("Kunne ikke uploade fil");
        setUploading(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("bureau-invoices")
        .getPublicUrl(storageData.path);

      const fileUrl = publicUrlData.publicUrl;

      const { data: inserted, error: insertError } = await supabase
        .from("bureau_invoices")
        .insert({
          bureau_id: bureauId,
          period_start: periodStart || null,
          period_end: periodEnd || null,
          amount: parseFloat(amount.replace(",", ".")),
          file_url: fileUrl,
        })
        .select("*")
        .single();

      if (insertError) {
        console.error(insertError);
        alert("Kunne ikke gemme faktura i databasen");
        setUploading(false);
        return;
      }

      setInvoices((prev) => [inserted as Invoice, ...prev]);
      setPeriodStart("");
      setPeriodEnd("");
      setAmount("");
      setFile(null);

      setUploading(false);
    } catch (err) {
      console.error(err);
      alert("Der skete en fejl under upload");
      setUploading(false);
    }
  }

  function formatMoney(num: number) {
    return num.toLocaleString("da-DK", {
      style: "currency",
      currency: "DKK",
      minimumFractionDigits: 0,
    });
  }

  function formatDate(d: string | null) {
    if (!d) return "-";
    return new Date(d).toLocaleDateString("da-DK");
  }

  return (
    <PageWrapper>
      <h1 className="page-title">Fakturaer</h1>
      <p style={{ marginTop: -6, marginBottom: 20 }}>
        Upload og se fakturaer for <strong>{bureauName || "..."}</strong>
      </p>

      {/* Upload-form */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: "1.1rem", marginBottom: 10 }}>Upload faktura</h2>

        <form
          onSubmit={handleUpload}
          style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label>Periode start</label>
            <input
              type="date"
              value={periodStart}
              onChange={(e) => setPeriodStart(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label>Periode slut</label>
            <input
              type="date"
              value={periodEnd}
              onChange={(e) => setPeriodEnd(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label>Fakturabeløb (DKK)</label>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="fx 12500"
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label>Faktura (PDF)</label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>

          <div style={{ gridColumn: "1 / -1", marginTop: 4 }}>
            <button type="submit" disabled={uploading}>
              {uploading ? "Uploader..." : "Gem faktura"}
            </button>
          </div>
        </form>
      </div>

      {/* Liste */}
      <div className="card">
        <h2 style={{ fontSize: "1.1rem", marginBottom: 10 }}>Tidligere fakturaer</h2>

        {loading ? (
          <p>Henter fakturaer...</p>
        ) : invoices.length === 0 ? (
          <p style={{ color: "var(--text-soft)" }}>Ingen fakturaer endnu.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Uploadet</th>
                <th>Periode</th>
                <th>Beløb</th>
                <th>Fil</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td>{formatDate(inv.created_at)}</td>
                  <td>
                    {formatDate(inv.period_start)} – {formatDate(inv.period_end)}
                  </td>
                  <td>{formatMoney(inv.amount)}</td>
                  <td>
                    <a
                      href={inv.file_url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: "0.9rem" }}
                    >
                      Åbn faktura
                    </a>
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
