"use client";

import { useEffect, useMemo } from "react";
import { BlockNoteEditor, PartialBlock } from "@blocknote/core";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";

export default function CallNotesEditor({
  value,
  onChange,
  height = 360
}: {
  value: any;
  onChange: (v: any) => void;
  height?: number;
}) {

  // PARSE INITIAL JSON
  const initialContent: PartialBlock[] | undefined = useMemo(() => {
    try {
      if (!value) return undefined;
      return JSON.parse(value);
    } catch {
      return undefined;
    }
  }, [value]);

  // CREATE EDITOR
  const editor = useMemo(() => {
    return BlockNoteEditor.create({
      initialContent: initialContent,
    });
  }, [initialContent]);

  // SAVE JSON CORRECTLY
  useEffect(() => {
    return editor.onChange(() => {
      const json = JSON.stringify(editor.topLevelBlocks); // ✔ correct JSON
      onChange(json);
    });
  }, [editor, onChange]);

  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        background: "white",
        overflow: "hidden",
      }}
    >
      <BlockNoteView
        editor={editor}
        style={{
          minHeight: height,
          maxHeight: height,
          overflow: "auto",
          background: "white",
        }}
      />
    </div>
  );
}
