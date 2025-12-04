"use client";

import React from "react";
import { BlockNoteView } from "@blocknote/mantine";
import { BlockNoteEditor } from "@blocknote/core";
import "@blocknote/mantine/style.css";

type Props = {
  phone: string;
  started: string;
  note: string | null;
  onClose: () => void;
};

export default function ReadOnlyNoteView({ phone, started, note, onClose }: Props) {
  // Safe JSON parse
  let initialContent: any = undefined;
  try {
    if (note) initialContent = JSON.parse(note);
  } catch {
    initialContent = undefined;
  }

  const editor = BlockNoteEditor.create({
    initialContent,
  });

  return (
    <div className="modal-backdrop">
      <div className="modal" style={{ maxWidth: 650 }}>
        <button className="modal-close" onClick={onClose}>
          &times;
        </button>

        <h2 style={{ marginBottom: 8, fontSize: "1.3rem" }}>
          Noter for {phone}
        </h2>

        <p
          style={{
            fontSize: "0.9rem",
            color: "var(--text-soft)",
            marginBottom: 14,
          }}
        >
          {started}
        </p>

        <div
          style={{
            border: "1px solid var(--border)",
            borderRadius: 12,
            padding: 16,
            background: "white",
            maxHeight: 320,
            overflowY: "auto",
          }}
        >
          <BlockNoteView editor={editor} editable={false} />
        </div>
      </div>
    </div>
  );
}
