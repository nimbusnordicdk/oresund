"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { handleLogout } from "@/lib/logout";
import { JSX } from "react";

const bureauLinks = [
  { href: "/bureau/dashboard", label: "Dashboard", icon: "home" },
  { href: "/bureau/leads", label: "Leads", icon: "users" },
  { href: "/bureau/closed", label: "Lukket Kunder", icon: "lock" },
  { href: "/bureau/faktura", label: "Fakturaer", icon: "invoice" },
];

function Icon({ name, active }: { name: string; active: boolean }) {
  const stroke = active ? "#fff" : "var(--text-soft)";

  const icons: Record<string, JSX.Element> = {
    home: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none"
        viewBox="0 0 24 24" strokeWidth={1.8} stroke={stroke}
        className="icon">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M3 9.75L12 3l9 6.75V21a.75.75 0 01-.75.75H3.75A.75.75 0 013 21V9.75z" />
      </svg>
    ),
    users: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none"
        viewBox="0 0 24 24" strokeWidth={1.8} stroke={stroke}
        className="icon">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M12 12c2.21 0 4-1.57 4-3.5S14.21 5 12 5s-4 1.57-4 3.5 1.79 3.5 4 3.5zM6 21v-2c0-1.66 2.69-3 6-3s6 1.34 6 3v2" />
      </svg>
    ),
    lock: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none"
        viewBox="0 0 24 24" strokeWidth={1.8} stroke={stroke}
        className="icon">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M12 17a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm6-7h-1V8a5 5 0 10-10 0v2H6a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2v-8a2 2 0 00-2-2zm-7 0H9V8a3 3 0 116 0v2h-2z" />
      </svg>
    ),
    invoice: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none"
        viewBox="0 0 24 24" strokeWidth={1.8} stroke={stroke}
        className="icon">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M7 3h10a2 2 0 012 2v14l-4-2-4 2-4-2-4 2V5a2 2 0 012-2z" />
      </svg>
    ),
  };

  return icons[name];
}

export function BureauSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">

      {/* LOGO */}
      <div style={{ textAlign: "center", marginBottom: 15 }}>
        <h2 style={{
          fontWeight: 700,
          fontSize: "1.25rem",
          color: "#000",
        }}>
          Bureau Portal
        </h2>
      </div>

      <nav className="sidebar-nav">
        {bureauLinks.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${active ? "active" : ""}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <Icon name={item.icon} active={active} />
              {item.label}
            </Link>
          );
        })}

        {/* LOGOUT */}
        <button
          onClick={handleLogout}
          className="sidebar-link"
          style={{
            marginTop: 25,
            textAlign: "left",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none"
            viewBox="0 0 24 24" strokeWidth={2}
            stroke="var(--text-soft)" className="icon">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M17 16l4-4m0 0l-4-4m4 4H9m4 8H5a2 2 0 01-2-2V6a2 2 0 012-2h8" />
          </svg>
          Log ud
        </button>
      </nav>
    </aside>
  );
}

export default BureauSidebar;
