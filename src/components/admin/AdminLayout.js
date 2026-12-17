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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const checkAuth = async () => {
      const localSession = apiService.getAdminSession();
      if (!localSession) {
        router.replace("/admin/login");
        return;
      }

      const verification = await apiService.verifyAdminSession();
      if (!active) return;

      if (!verification.valid) {
        router.replace("/admin/login");
        return;
      }

      setSession(verification.session);
      setLoading(false);
    };

    checkAuth();

    // Periodically check 2-hour session expiry while dashboard is open
    const interval = setInterval(() => {
      const current = apiService.getAdminSession();
      if (!current) {
        router.replace("/admin/login");
      }
    }, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [router]);

  const handleLogout = async () => {
    await apiService.logoutAdmin();
    router.replace("/admin/login");
  };

  const menuItems = [
    { label: "Dashboard", href: "/admin", icon: "layout-dashboard" },
    { label: "School Profile", href: "/admin/settings", icon: "settings" },
    { label: "About School", href: "/admin/about", icon: "book-open" },
    { label: "Academic Classes", href: "/admin/classes", icon: "graduation" },
    { label: "Faculty Directory", href: "/admin/faculty", icon: "users" },
    { label: "Admissions Info", href: "/admin/admissions", icon: "book" },
    { label: "Announcements", href: "/admin/announcements", icon: "megaphone" },
    { label: "Events", href: "/admin/events", icon: "calendar" },
    { label: "Gallery Photos", href: "/admin/gallery", icon: "image" },
    { label: "Contact Messages", href: "/admin/messages", icon: "mail" },
    { label: "Change Password", href: "/admin/change-password", icon: "lock" },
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

  const sidebarContent = (onNavigate) => (
    <>
      <div className="admin-sidebar-header">
        <SchoolLogo size="sm" variant="dark" showText={true} />
        <div style={{ marginTop: "0.5rem" }}>
          <span
            style={{
              fontSize: "0.72rem",
              backgroundColor: "var(--color-accent)",
              color: "var(--color-primary-dark)",
              padding: "0.2rem 0.5rem",
              borderRadius: "4px",
              fontWeight: 800,
            }}
          >
            PORTAL ADMIN
          </span>
        </div>
      </div>

      <nav className="admin-nav" aria-label="Administrator navigation">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => onNavigate?.()}
              className={`admin-nav-item ${isActive ? "active" : ""}`}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: "1.25rem", borderTop: "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <div
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              backgroundColor: "var(--color-accent)",
              color: "var(--color-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {session?.user?.name ? session.user.name.charAt(0).toUpperCase() : "A"}
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontSize: "0.825rem", fontWeight: 700, color: "#FFFFFF", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>
              {session?.user?.name || "Administrator"}
            </div>
            <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.65)", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>
              {session?.user?.email}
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
              gap: "0.3rem",
            }}
          >
            <Icon name="external-link" size={12} />
            <span>Live Site</span>
          </Link>

          <button
            type="button"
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
              gap: "0.3rem",
            }}
            title="Log out"
          >
            <Icon name="logout" size={12} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="admin-layout">
      {/* Desktop Sidebar */}
      <aside className="admin-sidebar">{sidebarContent()}</aside>

      {/* Mobile Collapsible Navigation Drawer */}
      {mobileNavOpen && (
        <div
          className="admin-mobile-drawer-backdrop"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="admin-mobile-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "flex-end", padding: "0.75rem 1rem 0" }}>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close admin menu"
                style={{ background: "none", border: "none", color: "#FFFFFF", cursor: "pointer" }}
              >
                <Icon name="x" size={22} />
              </button>
            </div>
            {sidebarContent(() => setMobileNavOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="admin-content-area">
        <header className="admin-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="admin-mobile-menu-btn"
              aria-label="Open administrator navigation menu"
            >
              <Icon name="menu" size={22} />
            </button>
            <h1 style={{ fontSize: "1.15rem", color: "var(--color-primary)" }}>{title}</h1>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Link href="/" className="btn btn-outline-primary btn-sm">
              <Icon name="external-link" size={14} />
              <span>View Website</span>
            </Link>
          </div>
        </header>

        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
