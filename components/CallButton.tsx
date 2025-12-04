"use client";

import { useVoip } from "@/hooks/useVoip";

export default function CallButton({ phone }: { phone: string | null }) {
  const { call } = useVoip();

  if (!phone) return null;

  return (
    <span
      className="icon-btn"
      style={{ border: "1px solid var(--border)" }}
      onClick={() => call(phone)}
    >
      <svg
        fill="none"
        strokeWidth="2"
        stroke="#000"
        viewBox="0 0 24 24"
      >
        <path d="M3 5.75C3 4.79 3.79 4 4.75 4h2.23c.59 0 1.12.34 1.36.87l1.47 3.21a1.75 1.75 0 01-.41 1.9l-1.36 1.36c1.09 2.43 2.99 4.33 5.42 5.42l1.36-1.36c.51-.51 1.31-.67 1.9-.41l3.21 1.47c.53.24.87.77.87 1.36v2.23c0 .96-.79 1.75-1.75 1.75A16.25 16.25 0 013 5.75z" />
      </svg>
    </span>
  );
}
