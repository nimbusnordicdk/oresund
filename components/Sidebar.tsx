"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { handleLogout } from "@/lib/logout";
import { JSX } from "react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: "home" },
  { href: "/bureauer", label: "Bureauer", icon: "building" },
  { href: "/leads", label: "Leads", icon: "users" },
  { href: "/ring-op", label: "Ring op", icon: "phone" },
  { href: "/chat", label: "Chat", icon: "chat" },
  { href: "/kalender", label: "Kalender", icon: "calendar" },
  { href: "/settings", label: "Indstillinger", icon: "cog" },
    { href: "/lukkede-kunder", label: "Lukket Kunder", icon: "cog" },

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
    building: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none"
        viewBox="0 0 24 24" strokeWidth={1.8} stroke={stroke}
        className="icon">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M3 21h18M9 21V9.75M15 21V5.25M9 9.75h6M9 5.25l6-.01" />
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
    phone: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none"
        viewBox="0 0 24 24" strokeWidth={1.8} stroke={stroke}
        className="icon">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M3 5.75C3 4.79 3.79 4 4.75 4h2.23c.59 0 1.12.34 1.36.87l1.47 3.21a1.75 1.75 0 01-.41 1.9l-1.36 1.36c1.09 2.43 2.99 4.33 5.42 5.42l1.36-1.36c.51-.51 1.31-.67 1.9-.41l3.21 1.47c.53.24.87.77.87 1.36v2.23c0 .96-.79 1.75-1.75 1.75A16.25 16.25 0 013 5.75z" />
      </svg>
    ),
    chat: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none"
        viewBox="0 0 24 24" strokeWidth={1.8} stroke={stroke}
        className="icon">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M8 10h8M8 14h5m-9 1.25V6a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2H7.25L4 19l.89-3.75z" />
      </svg>
    ),
    calendar: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none"
        viewBox="0 0 24 24" strokeWidth={1.8} stroke={stroke}
        className="icon">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M8 3v2m8-2v2M3 9h18M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    cog: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none"
        viewBox="0 0 24 24" strokeWidth={1.8} stroke={stroke}
        className="icon">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M10.325 4.317l1.175-2.12l1.175 2.12a1.988 1.988 0 001.563 1.063l2.29.332l-1.656 1.61a1.99 1.99 0 00-.573 1.76l.391 2.278l-2.048-1.076a1.99 1.99 0 00-1.852 0l-2.048 1.076l.391-2.278a1.99 1.99 0 00-.573-1.76L6.647 5.712l2.29-.332a1.988 1.988 0 001.388-1.063z" />
      </svg>
    ),
  };

  return icons[name];
}

export function Sidebar() {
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
          Øresund
        </h2>
      </div>

      <nav className="sidebar-nav">
        {links.map((item) => {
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
            marginTop: "25px",
            textAlign: "left",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          {/* Ikon med rød nuance */}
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

export default Sidebar;
