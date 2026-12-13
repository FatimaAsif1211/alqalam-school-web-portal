"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon, SchoolLogo } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminLayout({ children, title = "Admin Dashboard" }) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentSession = apiService.getAdminSession();
    if (!currentSession) {
      router.push("/admin/login");
    } else {
      setSession(currentSession);
      setLoading(false);
    }
  }, [router]);

  const handleLogout = () => {
    if (confirm("Are you sure you want to log out of the admin portal?")) {
      apiService.logoutAdmin();
      router.push("/admin/login");
    }
  };

  const menuItems = [
    { label: "Dashboard", href: "/admin", icon: "layout-dashboard" },
    { label: "Announcements", href: "/admin/announcements", icon: "megaphone" },
    { label: "News & Events", href: "/admin/events", icon: "calendar" },
    { label: "Gallery Photos", href: "/admin/gallery", icon: "image" },
    { label: "Faculty Directory", href: "/admin/faculty", icon: "user" },
    { label: "Academic Classes", href: "/admin/classes", icon: "graduation" },
    { label: "Admissions Info", href: "/admin/admissions", icon: "book" },
    { label: "Homepage Slider", href: "/admin/slider", icon: "image" },
    { label: "Messages & Enquiries", href: "/admin/messages", icon: "mail" },
    { label: "Website Settings", href: "/admin/settings", icon: "settings" }
  ];

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "var(--color-bg)" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ marginBottom: "1rem" }}>
            <SchoolLogo size="default" variant="light" showText={false} />
          </div>
          <p style={{ fontWeight: 600, color: "var(--color-primary)" }}>Verifying Administrator Session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <SchoolLogo size="sm" variant="dark" showText={true} />
          <div style={{ marginTop: "0.5rem" }}>
            <span style={{ fontSize: "0.72rem", backgroundColor: "var(--color-accent)", color: "var(--color-primary-dark)", padding: "0.2rem 0.5rem", borderRadius: "4px", fontWeight: 800 }}>
              PORTAL ADMIN
            </span>
          </div>
        </div>

        <nav className="admin-nav">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-nav-item ${isActive ? "active" : ""}`}
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer with Live Site link & Logout */}
        <div style={{ padding: "1.25rem", borderTop: "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: "var(--color-accent)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
              {session?.user?.name ? session.user.name.charAt(0) : "A"}
            </div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontSize: "0.825rem", fontWeight: 700, color: "#FFFFFF", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>
                {session?.user?.name || "Administrator"}
              </div>
              <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.6)" }}>
                {session?.user?.email || "admin@alqalam.edu"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.25rem" }}>
            <Link
              href="/"
              target="_blank"
              style={{
                flex: 1,
                padding: "0.45rem",
                borderRadius: "var(--radius-sm)",
                backgroundColor: "rgba(255,255,255,0.1)",
                color: "#FFFFFF",
                fontSize: "0.75rem",
                textAlign: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.3rem"
              }}
            >
              <Icon name="external-link" size={12} />
              <span>Live Site</span>
            </Link>

            <button
              onClick={handleLogout}
              style={{
                padding: "0.45rem 0.75rem",
                borderRadius: "var(--radius-sm)",
                backgroundColor: "rgba(220, 38, 38, 0.2)",
                color: "#FCA5A5",
                border: "1px solid rgba(220, 38, 38, 0.4)",
                fontSize: "0.75rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.3rem"
              }}
              title="Log out"
            >
              <Icon name="logout" size={12} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-content-area">
        {/* Topbar */}
        <header className="admin-topbar">
          <div>
            <h2 style={{ fontSize: "1.25rem", color: "var(--color-primary)" }}>{title}</h2>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
              Al-Qalam Arifwala Campus Admin
            </span>
            <div style={{ width: "1px", height: "24px", backgroundColor: "var(--color-border)" }} />
            <Link href="/" className="btn btn-outline-primary btn-sm">
              <Icon name="external-link" size={14} />
              <span>View Website</span>
            </Link>
          </div>
        </header>

        {/* Page Main */}
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
