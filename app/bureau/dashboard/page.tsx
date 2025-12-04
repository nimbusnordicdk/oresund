"use client";

import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import { supabase } from "@/lib/supabaseClient";
import { getCurrentBureau } from "@/lib/getCurrentBureau";

type KPI = {
  closedToday: number;
  bookedToday: number;
  meetingsToday: number;
};

export default function BureauDashboardPage() {
  const [bureauName, setBureauName] = useState<string>("");
  const [kpi, setKpi] = useState<KPI>({
    closedToday: 0,
    bookedToday: 0,
    meetingsToday: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      const bureau = await getCurrentBureau();
      if (!bureau) {
        setBureauName("Ukendt bureau");
        setLoading(false);
        return;
      }

      setBureauName(bureau.name);

      const today = new Date();
      const startOfDay = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      );
      const endOfDay = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + 1
      );

      const startIso = startOfDay.toISOString();
      const endIso = endOfDay.toISOString();

      // 1) Closed kunder i dag
      const { data: closedData } = await supabase
        .from("closed_leads")
        .select("id")
        .eq("bureau_id", bureau.id)
        .gte("created_at", startIso)
        .lt("created_at", endIso);

      const closedToday = closedData?.length || 0;

      // 2) Møder i dag + 3) Booket møder i dag (fra leads_{bureau.id})
      const leadsTable = `leads_${bureau.id.replace(/-/g, "_")}`;

      const { data: leadsData } = await supabase
        .from(leadsTable)
        .select("status, meeting_at");

      let bookedToday = 0;
      let meetingsToday = 0;

      if (leadsData) {
        for (const l of leadsData as any[]) {
          if (l.status === "Møde booket") {
            const created = new Date(l.created_at || l.meeting_at);
            if (created >= startOfDay && created < endOfDay) {
              bookedToday++;
            }
          }

          if (l.meeting_at) {
            const m = new Date(l.meeting_at);
            if (m >= startOfDay && m < endOfDay) {
              meetingsToday++;
            }
          }
        }
      }

      setKpi({
        closedToday,
        bookedToday,
        meetingsToday,
      });

      setLoading(false);
    }

    loadData();
  }, []);

  return (
    <PageWrapper>
      <h1 className="page-title">Bureau dashboard</h1>
      <p style={{ marginTop: -6, marginBottom: 22 }}>
        Oversigt for <strong>{bureauName || "..."}</strong>
      </p>

      {/* KPI bokse */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div className="card" style={{ padding: 16 }}>
          <p style={{ fontSize: 13, color: "var(--text-soft)", marginBottom: 6 }}>
            Lukkede kunder i dag
          </p>
          <p style={{ fontSize: 28, fontWeight: 700 }}>
            {loading ? "…" : kpi.closedToday}
          </p>
        </div>

        <div className="card" style={{ padding: 16 }}>
          <p style={{ fontSize: 13, color: "var(--text-soft)", marginBottom: 6 }}>
            Bookede møder i dag
          </p>
          <p style={{ fontSize: 28, fontWeight: 700 }}>
            {loading ? "…" : kpi.bookedToday}
          </p>
        </div>

        <div className="card" style={{ padding: 16 }}>
          <p style={{ fontSize: 13, color: "var(--text-soft)", marginBottom: 6 }}>
            Møder til afholdelse i dag
          </p>
          <p style={{ fontSize: 28, fontWeight: 700 }}>
            {loading ? "…" : kpi.meetingsToday}
          </p>
        </div>
      </div>

      {/* Her kan vi senere smide grafer for bureauet, men du bad kun om KPI lige nu */}
      <div className="card">
        <p style={{ fontSize: 14, color: "var(--text-soft)" }}>
          Her kan vi senere vise grafer over salg og møder pr. måned for netop
          dette bureau.
        </p>
      </div>
    </PageWrapper>
  );
}
