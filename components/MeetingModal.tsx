"use client";

type MeetingModalProps = {
  open: boolean;
  onClose: () => void;
  lead: any;
  onSave: (dateTime: string | null) => void;
  initialValue: string | null;
};

export default function MeetingModal({
  open,
  onClose,
  lead,
  onSave,
  initialValue,
}: MeetingModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal" style={{ maxWidth: 450 }}>
        <button className="modal-close" onClick={onClose}>
          &times;
        </button>

        <h2 style={{ marginBottom: 18 }}>Book møde</h2>

        <p style={{ marginBottom: 18, color: "var(--text-soft)" }}>
          {lead.name} · {lead.email} · {lead.phone}
        </p>

        <label>Dato og tid</label>
        <input
          type="datetime-local"
          id="meeting-dt"
          defaultValue={initialValue || ""}
        />

        <button
          style={{ marginTop: 20, width: "100%" }}
          onClick={() => {
            const dt = (document.getElementById(
              "meeting-dt"
            ) as HTMLInputElement).value;
            onSave(dt || null);
          }}
        >
          Gem møde
        </button>
      </div>
    </div>
  );
}
