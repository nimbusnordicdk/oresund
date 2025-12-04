"use client";

import { Sidebar } from "@/components/Sidebar";
import { ProtectedPage } from "@/components/ProtectedPage";

export default function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedPage>
      <Sidebar />
      <div className="page">
        {children}
      </div>
    </ProtectedPage>
  );
}
