"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, SchoolLogo } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function Header({ school: initialSchool = null }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [school, setSchool] = useState(initialSchool);

  useEffect(() => {
    if (initialSchool) {
      setSchool(initialSchool);
      return;
    }
    let active = true;
    apiService
      .getPublicProfile()
      .then((data) => {
        if (active && data) setSchool(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialSchool]);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "School Profile", href: "/school-profile" },
    { label: "About", href: "/about" },
    { label: "Academics", href: "/academics" },
    { label: "Faculty", href: "/faculty" },
    { label: "Admission", href: "/admissions" },
    { label: "Announcements", href: "/announcements" },
    { label: "Events", href: "/events" },
    { label: "Gallery", href: "/gallery" },
    { label: "Contact", href: "/contact" },
  ];

  const schoolName = school?.name || "Al-Qalam Grammar School";
  const tagline = school?.tagline || "Building a Better Future Together";

  return (
    <>
      {/* 1. Announcement Bar */}
      <div className="announcement-bar">
        <div className="container announcement-bar-content">
          <div className="announcement-left">
            <span className="announcement-badge">
              <Icon name="megaphone" size={15} />
            </span>
            <span>
              Welcome to {schoolName} | {tagline}
            </span>
          </div>

          <div className="announcement-right">
            <div className="announcement-links">
              <Link href="/announcements" className="announcement-link">
                <Icon name="megaphone" size={13} />
                <span>Notices</span>
              </Link>
              <Link href="/events" className="announcement-link">
                <Icon name="calendar" size={13} />
                <span>Events</span>
              </Link>
              <Link href="/gallery" className="announcement-link">
                <Icon name="image" size={13} />
                <span>Gallery</span>
              </Link>
              <Link href="/contact" className="announcement-link">
                <Icon name="phone" size={13} />
                <span>Contact</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Header */}
      <header className="main-header">
        <div className="container header-container">
          <Link href="/" style={{ textDecoration: "none", flexShrink: 0 }}>
            <SchoolLogo size="default" variant="light" showText={true} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="header-nav" aria-label="Main navigation">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-link ${isActive ? "active" : ""}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Action buttons */}
          <div className="header-actions">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="search-button"
              aria-label="Search announcements and events"
              title="Search"
            >
              <Icon name="search" size={18} />
            </button>

            <Link
              href="/admin/login"
              className="btn btn-outline-primary btn-sm"
              style={{ fontSize: "0.8rem", padding: "0.4rem 0.8rem", whiteSpace: "nowrap" }}
            >
              <span>Portal</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mobile-menu-toggle"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Icon name={mobileMenuOpen ? "x" : "menu"} size={26} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(10, 28, 42, 0.7)",
            zIndex: 998,
            backdropFilter: "blur(4px)",
          }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "290px",
              maxWidth: "85vw",
              height: "100%",
              backgroundColor: "#FFFFFF",
              padding: "1.5rem",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              overflowY: "auto",
              boxShadow: "-4px 0 20px rgba(0,0,0,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <SchoolLogo size="sm" variant="light" showText={true} />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-primary)" }}
              >
                <Icon name="x" size={24} />
              </button>
            </div>

            <nav aria-label="Mobile navigation" style={{ display: "flex", flexDirection: "column", gap: "0.35rem", marginTop: "0.5rem" }}>
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      padding: "0.65rem 1rem",
                      borderRadius: "8px",
                      fontWeight: 600,
                      fontSize: "0.92rem",
                      color: isActive ? "#FFFFFF" : "var(--color-primary)",
                      backgroundColor: isActive ? "var(--color-primary)" : "transparent",
                      textDecoration: "none",
                    }}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "0.65rem", paddingTop: "1rem", borderTop: "1px solid var(--color-border)" }}>
              <Link
                href="/admissions"
                onClick={() => setMobileMenuOpen(false)}
                className="btn btn-accent"
                style={{ width: "100%" }}
              >
                <span>Admission Guide</span>
              </Link>
              <Link
                href="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="btn btn-outline-primary"
                style={{ width: "100%" }}
              >
                <span>Admin Portal</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Quick Search Modal */}
      {searchOpen && (
        <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "520px" }}>
            <div className="modal-header">
              <h3 style={{ fontSize: "1.1rem" }}>Search School Portal</h3>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}
              >
                <Icon name="x" size={20} />
              </button>
            </div>
            <div className="modal-body">
              <input
                type="text"
                placeholder="Search announcements, events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input"
                autoFocus
              />

              <div style={{ marginTop: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--color-text-muted)" }}>
                  QUICK TOPICS
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {["Admission", "PTM", "Exams", "Sports", "Holidays"].map((term) => (
                    <button
                      type="button"
                      key={term}
                      onClick={() => setSearchQuery(term)}
                      style={{
                        padding: "0.4rem 0.8rem",
                        borderRadius: "20px",
                        border: "1px solid var(--color-border)",
                        backgroundColor: "var(--color-bg)",
                        fontSize: "0.85rem",
                        cursor: "pointer",
                      }}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" onClick={() => setSearchOpen(false)} className="btn btn-outline-primary btn-sm">
                Close
              </button>
              <Link
                href={`/news-events?search=${encodeURIComponent(searchQuery)}`}
                onClick={() => setSearchOpen(false)}
                className="btn btn-primary btn-sm"
              >
                Search Updates
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
