"use client";

import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import { supabase } from "@/lib/supabaseClient";

type Bureau = {
  id: string;
  name: string;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
};

export default function BureauPage() {
  const [bureaus, setBureaus] = useState<Bureau[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  useEffect(() => {
    loadBureaus();
  }, []);

  async function loadBureaus() {
    setLoading(true);

    const { data, error } = await supabase
      .from("bureaus")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) setBureaus(data);
    setLoading(false);
  }

  async function createBureau(e: any) {
    e.preventDefault();

    const { data, error } = await supabase
      .from("bureaus")
      .insert({
        name,
        contact_name: contactName,
        contact_email: contactEmail,
        contact_phone: contactPhone,
      })
      .select()
      .single();

    if (error) {
      alert(error.message);
      return;
    }

    // ---------- AUTO CREATE LEADS TABLE ----------
    await supabase.rpc("create_leads_table_for_bureau", {
      bureau_id: data.id,
    });

    setModalOpen(false);
    setName("");
    setContactName("");
    setContactEmail("");
    setContactPhone("");

    loadBureaus();
  }

  return (
    <PageWrapper>
      <div className="page-header" style={{
        display: "flex", justifyContent: "space-between", alignItems: "center"
      }}>
        <h1 className="page-title">Bureauer</h1>
        <button onClick={() => setModalOpen(true)}>Opret bureau</button>
      </div>

      <div className="card">
        {loading ? (
          <p>Henter bureauer...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Navn</th>
                <th>Kontaktperson</th>
                <th>Email</th>
                <th>Telefon</th>
              </tr>
            </thead>
            <tbody>
              {bureaus.map((b) => (
                <tr
                  key={b.id}
                  style={{ cursor: "pointer" }}
                  onClick={() => (window.location.href = `/bureauer/${b.id}`)}
                >
                  <td>{b.name}</td>
                  <td>{b.contact_name}</td>
                  <td>{b.contact_email}</td>
                  <td>{b.contact_phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* MODAL */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <button className="modal-close" onClick={() => setModalOpen(false)}>
              &times;
            </button>

            <h2>Opret bureau</h2>

            <form onSubmit={createBureau}>
              <label>Bureau navn</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} />

              <label style={{ marginTop: 12 }}>Kontaktperson</label>
              <input value={contactName} onChange={(e) => setContactName(e.target.value)} />

              <label style={{ marginTop: 12 }}>Email</label>
              <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />

              <label style={{ marginTop: 12 }}>Telefon</label>
              <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />

              <button style={{ marginTop: 20, width: "100%" }}>Opret</button>
            </form>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
