"use client";

import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import { supabase } from "@/lib/supabaseClient";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

type MeetingRow = {
  id: string;
  title: string;
  description: string | null;
  start_at: string;
  end_at: string;
};

type Bureau = {
  id: string;
  name: string;
};

type LeadRow = {
  id: string;
  name: string | null;
  phone: string | null;
  meeting_at: string | null;
};

type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  backgroundColor?: string;
  borderColor?: string;
  extendedProps: {
    type: "manual" | "lead";
    description?: string | null;
    bureauName?: string;
    phone?: string | null;
  };
};

type ModalMode = "create" | "edit" | "view-lead" | null;

export default function KalenderPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [activeEvent, setActiveEvent] = useState<CalendarEvent | null>(null);

  // Form state (kun til manual events)
  const [formTitle, setFormTitle] = useState("");
  const [formStart, setFormStart] = useState("");
  const [formEnd, setFormEnd] = useState("");
  const [formDescription, setFormDescription] = useState("");

  // ---------- Helpers til dato ----------
  function toLocalInputValue(date: Date | string) {
    const d = typeof date === "string" ? new Date(date) : date;
    if (Number.isNaN(d.getTime())) return "";
    const off = d.getTimezoneOffset();
    const local = new Date(d.getTime() - off * 60 * 1000);
    return local.toISOString().slice(0, 16); // "YYYY-MM-DDTHH:mm"
  }

  function localInputToIso(value: string) {
    if (!value) return new Date().toISOString();
    const d = new Date(value);
    return d.toISOString();
  }

  function formatPretty(dateString: string) {
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleString("da-DK", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // ---------- LOAD DATA ----------
  async function loadEvents() {
    setLoading(true);

    // Hent bruger
    const { data: sessionData } = await supabase.auth.getUser();
    const user = sessionData.user;
    if (!user) {
      setLoading(false);
      return;
    }

    // Hent egne meetings + bureaus i parallel
    const [meetingsRes, bureausRes] = await Promise.all([
      supabase
        .from("meetings")
        .select("*")
        .eq("user_id", user.id)
        .order("start_at", { ascending: true }),
      supabase.from("bureaus").select("id, name"),
    ]);

    const manualEvents: CalendarEvent[] = [];
    const leadEvents: CalendarEvent[] = [];

    // MANUAL EVENTS
    if (!meetingsRes.error && meetingsRes.data) {
      (meetingsRes.data as MeetingRow[]).forEach((m) => {
        manualEvents.push({
          id: m.id,
          title: m.title,
          start: m.start_at,
          end: m.end_at,
          backgroundColor: "#000000",
          borderColor: "#000000",
          extendedProps: {
            type: "manual",
            description: m.description,
          },
        });
      });
    }

    // LEAD MØDER FRA ALLE BUREAU-TABELLER
    if (!bureausRes.error && bureausRes.data) {
      const bureaus = bureausRes.data as Bureau[];

      for (const bureau of bureaus) {
        const tableName = `leads_${bureau.id.replace(/-/g, "_")}`;

        const { data: leadData, error: leadError } = await supabase
          .from(tableName)
          .select("id, name, phone, meeting_at")
          .not("meeting_at", "is", null);

        if (leadError || !leadData) continue;

        (leadData as LeadRow[]).forEach((lead) => {
          if (!lead.meeting_at) return;

          const start = new Date(lead.meeting_at);
          const end = new Date(start.getTime() + 30 * 60 * 1000); // +30 min

          leadEvents.push({
            id: `lead-${lead.id}`,
            title: lead.name || "Lead uden navn",
            start: start.toISOString(),
            end: end.toISOString(),
            backgroundColor: "#e5e7eb",
            borderColor: "#e5e7eb",
            extendedProps: {
              type: "lead",
              bureauName: bureau.name,
              phone: lead.phone,
            },
          });
        });
      }
    }

    setEvents([...manualEvents, ...leadEvents]);
    setLoading(false);
  }

  useEffect(() => {
    loadEvents();
  }, []);

  // ---------- MODAL OPEN / CLOSE ----------

  function openCreateModal(date?: Date) {
    setModalMode("create");
    setActiveEvent(null);

    const start = date || new Date();
    const end = new Date(start.getTime() + 60 * 60 * 1000);

    setFormTitle("");
    setFormDescription("");
    setFormStart(toLocalInputValue(start));
    setFormEnd(toLocalInputValue(end));

    setModalOpen(true);
  }

  function openEditModal(event: CalendarEvent) {
    setModalMode("edit");
    setActiveEvent(event);

    setFormTitle(event.title);
    setFormDescription(event.extendedProps.description || "");
    setFormStart(toLocalInputValue(event.start));
    setFormEnd(toLocalInputValue(event.end));

    setModalOpen(true);
  }

  function openLeadViewModal(event: CalendarEvent) {
    setModalMode("view-lead");
    setActiveEvent(event);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setModalMode(null);
    setActiveEvent(null);
  }

  // ---------- SAVE / UPDATE MANUAL EVENTS ----------
  async function handleSaveEvent(e: React.FormEvent) {
    e.preventDefault();

    if (!formTitle.trim()) {
      alert("Titel er påkrævet");
      return;
    }

    const startIso = localInputToIso(formStart);
    const endIso = localInputToIso(formEnd);

    const { data: sessionData } = await supabase.auth.getUser();
    const user = sessionData.user;
    if (!user) {
      alert("Ingen bruger-session");
      return;
    }

    if (modalMode === "create") {
      const { error } = await supabase.from("meetings").insert({
        user_id: user.id,
        title: formTitle.trim(),
        description: formDescription.trim() || null,
        start_at: startIso,
        end_at: endIso,
      });

      if (error) {
        console.error("Create meeting error", error);
        alert("Kunne ikke oprette event");
        return;
      }
    }

    if (modalMode === "edit" && activeEvent && activeEvent.extendedProps.type === "manual") {
      const { error } = await supabase
        .from("meetings")
        .update({
          title: formTitle.trim(),
          description: formDescription.trim() || null,
          start_at: startIso,
          end_at: endIso,
        })
        .eq("id", activeEvent.id);

      if (error) {
        console.error("Update meeting error", error);
        alert("Kunne ikke opdatere event");
        return;
      }
    }

    closeModal();
    await loadEvents();
  }

  // ---------- REACT PÅ KLIK I KALENDER ----------
  function handleDateClick(arg: any) {
    // Klik på tom dag → opret nyt event med dato som start
    openCreateModal(arg.date);
  }

  function handleEventClick(arg: any) {
    const fcEvent = arg.event;
    const eventId = fcEvent.id;

    const found = events.find((e) => e.id === eventId);
    if (!found) return;

    if (found.extendedProps.type === "lead") {
      openLeadViewModal(found);
    } else {
      openEditModal(found);
    }
  }

  return (
    <PageWrapper>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 18,
        }}
      >
        <h1 className="page-title" style={{ marginBottom: 0 }}>
          Kalender
        </h1>

        <button
          className="btn"
          type="button"
          onClick={() => openCreateModal()}
        >
          + Nyt kalender-event
        </button>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        {loading ? (
          <p>Henter kalender...</p>
        ) : (
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "dayGridMonth,timeGridWeek,timeGridDay",
            }}
            height="auto"
            events={events}
            dateClick={handleDateClick}
            eventClick={handleEventClick}
            selectable={true}
            firstDay={1} // mandag
            slotMinTime="07:00:00"
            slotMaxTime="20:00:00"
          />
        )}
      </div>

      {/* Modal */}
      {modalOpen && modalMode && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 520 }}>
            <button className="modal-close" onClick={closeModal}>
              &times;
            </button>

            {/* MANUAL EVENT CREATE / EDIT */}
            {modalMode !== "view-lead" && (
              <>
                <h2 style={{ marginBottom: 16 }}>
                  {modalMode === "create" ? "Nyt kalender-event" : "Redigér event"}
                </h2>

                <form
                  onSubmit={handleSaveEvent}
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <div>
                    <label>Titel</label>
                    <input
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div style={{ display: "flex", gap: 10 }}>
                    <div style={{ flex: 1 }}>
                      <label>Start</label>
                      <input
                        type="datetime-local"
                        value={formStart}
                        onChange={(e) => setFormStart(e.target.value)}
                        required
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label>Slut</label>
                      <input
                        type="datetime-local"
                        value={formEnd}
                        onChange={(e) => setFormEnd(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label>Beskrivelse</label>
                    <textarea
                      rows={4}
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder="Evt. noter til mødet..."
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: 10,
                      marginTop: 10,
                    }}
                  >
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={closeModal}
                    >
                      Annuller
                    </button>
                    <button type="submit">Gem event</button>
                  </div>
                </form>
              </>
            )}

            {/* LEAD MØDE VIEW-ONLY */}
            {modalMode === "view-lead" && activeEvent && (
              <>
                <h2 style={{ marginBottom: 12 }}>
                  Lead-møde: {activeEvent.title}
                </h2>
                <p
                  style={{
                    fontSize: "0.9rem",
                    color: "var(--text-soft)",
                    marginBottom: 12,
                  }}
                >
                  {activeEvent.extendedProps.bureauName && (
                    <>
                      Bureau:{" "}
                      <strong>{activeEvent.extendedProps.bureauName}</strong>
                      <br />
                    </>
                  )}
                  {activeEvent.extendedProps.phone && (
                    <>
                      Telefon: {activeEvent.extendedProps.phone}
                      <br />
                    </>
                  )}
                  Tid: {formatPretty(activeEvent.start)}
                </p>

                <p style={{ fontSize: "0.9rem", color: "var(--text-soft)" }}>
                  Dette møde stammer fra et lead og kan ændres via lead-siden,
                  ikke direkte i kalenderen.
                </p>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginTop: 20,
                  }}
                >
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={closeModal}
                  >
                    Luk
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
