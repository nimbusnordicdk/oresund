"use client";

import BureauSidebar from "./sidebar";

export default function BureauLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="layout">
      <BureauSidebar />
      <main className="content">{children}</main>
    </div>
  );
}
